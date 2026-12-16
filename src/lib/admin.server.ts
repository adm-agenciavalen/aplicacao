import { db, type RowDataPacket } from "./db.server";
import { group, isStep, isUtmKey, route, stages } from "./catalog";
import type { Lead } from "./crm-model";
import type { UtmRow } from "./utm-report";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

interface Row {
  id: string;
  payload: Json;
  stage: string;
  status: string;
  created: string;
  updated: string;
  sales_stage: string;
  hidden_from_board: boolean;
  archived_at: string | null;
}

const text = (v: unknown) => (typeof v === "string" ? v : "");

function toLead({ payload, ...rest }: Row): Lead {
  const p: Record<string, Json | undefined> =
    payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};
  const rawUtm = p["utm"];
  const utm: Record<string, string> = {};
  if (rawUtm && typeof rawUtm === "object" && !Array.isArray(rawUtm))
    for (const [k, v] of Object.entries(rawUtm))
      if (isUtmKey(k) && typeof v === "string") utm[k] = v;
  const rawGoals = p["goals"];
  return {
    ...rest,
    name: text(p["name"]),
    email: text(p["email"]),
    phone: text(p["phone"]),
    model: text(p["model"]),
    ig: text(p["ig"]),
    noInstagram: p["noInstagram"] === true,
    experience: text(p["experience"]),
    goals: Array.isArray(rawGoals)
      ? rawGoals.filter((g): g is string => typeof g === "string")
      : [],
    service: text(p["service"]),
    app: text(p["app"]),
    digital: text(p["digital"]),
    priority: text(p["priority"]),
    payment: text(p["payment"]),
    source: text(p["source"]),
    utm,
  };
}

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : v == null ? null : String(v));

function parsePayload(raw: unknown): Json {
  if (typeof raw !== "string") return (raw ?? {}) as Json;
  try {
    return JSON.parse(raw) as Json;
  } catch {
    return {};
  }
}

export async function fetchLeads(original: boolean): Promise<Lead[]> {
  const pool = await db();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, payload, stage, status, created, updated, sales_stage, hidden_from_board, archived_at
     FROM applications ${original ? "" : "WHERE archived_at IS NULL"}
     ORDER BY updated DESC, id`,
  );
  return rows.map((r) =>
    toLead({
      id: String(r["id"]),
      payload: parsePayload(r["payload"]),
      stage: String(r["stage"]),
      status: String(r["status"]),
      created: iso(r["created"]) ?? "",
      updated: iso(r["updated"]) ?? "",
      sales_stage: String(r["sales_stage"]),
      hidden_from_board: Number(r["hidden_from_board"]) === 1,
      archived_at: iso(r["archived_at"]),
    }),
  );
}

export interface Metrics {
  leads: { started: number; completed: number };
  rows: { step: string; reached: number; lost: number; converted: number }[];
  funnel: number[];
}

const num = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);

/** Counts how many applications reached each of the seven stages. */
export function funnelCounts(
  buckets: {
    furthest: number;
    stage: string;
    status: string;
    service: string | null;
    quantity: number;
  }[],
) {
  const counts = stages.map(() => 0);
  for (const b of buckets) {
    const path = route(b.service);
    const position = isStep(b.stage) ? path.indexOf(b.stage) : -1;
    // Submitting a question unlocks the next screen.
    const unlocked = position >= 0 ? group[path[position + 1] ?? "done"] + 1 : 1;
    const peak = b.status === "concluída" ? stages.length : Math.max(b.furthest, unlocked);
    for (let i = 0; i < Math.min(peak, stages.length); i++)
      counts[i] = (counts[i] ?? 0) + b.quantity;
  }
  return counts;
}

export async function fetchMetrics(): Promise<Metrics> {
  const pool = await db();
  const [[leads]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS started, COALESCE(SUM(status = 'concluída'), 0) AS completed
     FROM applications WHERE archived_at IS NULL`,
  );
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT step, COUNT(*) AS reached,
       SUM(CASE WHEN latest = 1 AND complete = 0 AND touched <= UTC_TIMESTAMP(3) - INTERVAL 1 DAY THEN 1 ELSE 0 END) AS lost,
       SUM(CASE WHEN step = 'start' AND complete = 1 AND entry = 1 THEN 1 ELSE 0 END) AS converted
     FROM (
       SELECT v.step, v.touched,
         ROW_NUMBER() OVER (PARTITION BY v.visit ORDER BY v.sequence DESC, v.touched DESC) AS latest,
         CASE WHEN a.status = 'concluída' THEN 1 ELSE 0 END AS complete,
         MAX(CASE WHEN v.step = 'start' THEN 1 ELSE 0 END) OVER (PARTITION BY v.visit) AS entry
       FROM funnel_views v LEFT JOIN applications a ON a.id = v.visit
       WHERE a.archived_at IS NULL
     ) ranked
     GROUP BY step`,
  );
  const [buckets] = await pool.query<RowDataPacket[]>(
    `SELECT furthest, stage, status,
       JSON_UNQUOTE(JSON_EXTRACT(payload, '$.service')) AS service, COUNT(*) AS quantity
     FROM applications WHERE archived_at IS NULL
     GROUP BY furthest, stage, status, service`,
  );
  return {
    leads: { started: num(leads?.["started"]), completed: num(leads?.["completed"]) },
    rows: rows.map((r) => ({
      step: text(r["step"]),
      reached: num(r["reached"]),
      lost: num(r["lost"]),
      converted: num(r["converted"]),
    })),
    funnel: funnelCounts(
      buckets.map((b) => ({
        furthest: num(b["furthest"]),
        stage: text(b["stage"]),
        status: text(b["status"]),
        service: typeof b["service"] === "string" && b["service"] !== "null" ? b["service"] : null,
        quantity: num(b["quantity"]),
      })),
    ),
  };
}

/** One row per active application, without contact data: what the campaign report needs. */
export async function fetchUtmRows(): Promise<UtmRow[]> {
  const pool = await db();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT created, stage, status, furthest, sales_stage,
       JSON_UNQUOTE(JSON_EXTRACT(payload, '$.service')) AS service,
       JSON_EXTRACT(payload, '$.utm') AS utm
     FROM applications WHERE archived_at IS NULL`,
  );
  return rows.map((r) => {
    const raw = parsePayload(r["utm"]);
    const utm: Record<string, string> = {};
    if (raw && typeof raw === "object" && !Array.isArray(raw))
      for (const [k, v] of Object.entries(raw))
        if (isUtmKey(k) && typeof v === "string") utm[k] = v;
    const service =
      typeof r["service"] === "string" && r["service"] !== "null" ? r["service"] : null;
    return {
      created: iso(r["created"]) ?? "",
      stage: text(r["stage"]),
      status: text(r["status"]),
      furthest: num(r["furthest"]),
      service,
      sales: text(r["sales_stage"]),
      utm,
    };
  });
}
