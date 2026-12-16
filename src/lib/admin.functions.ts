import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireAdmin } from "./auth.middleware";
import { fetchLeads, fetchMetrics, fetchUtmRows } from "./admin.server";
import { salesStages, type Lead } from "./crm-model";
import { db, type ResultSetHeader } from "./db.server";

const id = z.string().regex(/^[a-f0-9-]{36}$/);

/** Contacts for the CRM. `original` also brings the ones archived from the main sheet. */
export const listLeads = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ original: z.boolean() }).parse(d))
  .handler(
    async ({ data, context }): Promise<{ admin: boolean; email: string; leads: Lead[] }> => ({
      admin: true,
      email: context.admin.email,
      leads: await fetchLeads(data.original),
    }),
  );

export const getMetrics = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => ({
    admin: true,
    email: context.admin.email,
    metrics: await fetchMetrics(),
  }));

/** Campaign report rows (no contact data). */
export const getUtmRows = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => ({ rows: await fetchUtmRows() }));

/** Moves a contact only if it is still in the stage the seller saw. */
export const moveLead = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) =>
    z
      .object({ id, from: z.string(), to: z.string() })
      .refine((v) => salesStages.includes(v.from) && salesStages.includes(v.to))
      .parse(d),
  )
  .handler(async ({ data }) => {
    const pool = await db();
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE applications SET sales_stage = ? WHERE id = ? AND sales_stage = ? AND archived_at IS NULL",
      [data.to, data.id, data.from],
    );
    // affectedRows counts matched rows even when from === to.
    const ok = result.affectedRows > 0;
    return { ok, conflict: !ok };
  });

export const hideFromBoard = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ id }).parse(d))
  .handler(async ({ data }) => {
    const pool = await db();
    const [result] = await pool.query<ResultSetHeader>(
      "UPDATE applications SET hidden_from_board = 1 WHERE id = ?",
      [data.id],
    );
    if (!result.affectedRows) throw new Error("Não foi possível confirmar a exclusão.");
    return { ok: true };
  });

/** Archives from the main sheet, board and metrics; the original sheet keeps the record. */
export const archiveLeads = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((d) => z.object({ ids: z.array(id).min(1).max(5000) }).parse(d))
  .handler(async ({ data }) => {
    const ids = [...new Set(data.ids)];
    const pool = await db();
    for (let i = 0; i < ids.length; i += 100) {
      await pool.query(
        "UPDATE applications SET archived_at = UTC_TIMESTAMP(3) WHERE id IN (?) AND archived_at IS NULL",
        [ids.slice(i, i + 100)],
      );
    }
    return { ok: true };
  });
