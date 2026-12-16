import { db, type RowDataPacket } from "./db.server";

const DONE = "concluída";
const FINAL_STAGES = ["service", "app", "digital", "proof", "offer"];

/**
 * Saves one funnel step. A finished or archived application is never overwritten, and only the
 * holder of the application's credential (stored as a hash) can update it.
 * Returns "saved" or "conflict".
 */
export async function saveApplicationRow(row: {
  id: string;
  token: string;
  payload: unknown;
  stage: string;
  status: string;
  furthest: number;
}): Promise<"saved" | "conflict"> {
  const pool = await db();
  const payload = JSON.stringify(row.payload);
  for (let attempt = 0; attempt < 2; attempt++) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [found] = await conn.query<RowDataPacket[]>(
        "SELECT token, status, archived_at FROM applications WHERE id = ? FOR UPDATE",
        [row.id],
      );
      const existing = found[0];
      let result: "saved" | "conflict";
      if (!existing) {
        await conn.query(
          `INSERT INTO applications (id, token, payload, stage, status, created, updated, furthest)
           VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3), ?)`,
          [row.id, row.token, payload, row.stage, row.status, row.furthest],
        );
        result = "saved";
      } else if (existing["token"] !== row.token) {
        result = "conflict";
      } else if (existing["archived_at"] === null && existing["status"] !== DONE) {
        await conn.query(
          `UPDATE applications SET furthest = GREATEST(furthest, ?), payload = ?, stage = ?, status = ?,
             updated = UTC_TIMESTAMP(3) WHERE id = ?`,
          [row.furthest, payload, row.stage, row.status, row.id],
        );
        result = "saved";
      } else {
        // Re-sending the last answer of an already finished application is accepted, not repeated.
        result =
          existing["status"] === DONE && row.status === DONE && FINAL_STAGES.includes(row.stage)
            ? "saved"
            : "conflict";
      }
      await conn.commit();
      return result;
    } catch (error) {
      await conn.rollback().catch(() => undefined);
      // Two first saves raced on the same id: retry once as an update.
      if ((error as { code?: string }).code === "ER_DUP_ENTRY" && attempt === 0) continue;
      throw error;
    } finally {
      conn.release();
    }
  }
  return "conflict";
}

/** Keeps the highest sequence per visit and screen. */
export async function recordFunnelView(visit: string, step: string, sequence: number) {
  const pool = await db();
  // `touched` is assigned before `sequence` so both compare against the stored value.
  await pool.query(
    `INSERT INTO funnel_views (\`key\`, visit, step, sequence, touched)
     VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3))
     ON DUPLICATE KEY UPDATE
       touched = IF(VALUES(sequence) > sequence, VALUES(touched), touched),
       sequence = GREATEST(sequence, VALUES(sequence))`,
    [`${visit}-${step}`, visit, step, sequence],
  );
}
