// Campaign report for the metrics panel: the application funnel and CRM outcome by UTM value.
// Pure functions, shared by the browser and the tests.
import { group, isStep, route, stages } from "./catalog";

export interface UtmRow {
  created: string;
  stage: string;
  status: string;
  furthest: number;
  service: string | null;
  sales: string;
  utm: Record<string, string>;
}

export const dimensions = {
  utm_source: "Origem (utm_source)",
  utm_medium: "Mídia (utm_medium)",
  utm_campaign: "Campanha (utm_campaign)",
  utm_content: "Anúncio (utm_content)",
  utm_term: "Termo / conjunto (utm_term)",
} as const;
export type Dimension = keyof typeof dimensions;

export const periods = {
  "7": "Últimos 7 dias",
  "30": "Últimos 30 dias",
  "90": "Últimos 90 dias",
  all: "Todo o período",
} as const;
export type Period = keyof typeof periods;

export const NO_UTM = "(sem UTM)";

/** How many of the funnel stages (1..stages.length) the application reached; same rule as the main funnel. */
export function reached(row: UtmRow): number {
  if (row.status === "concluída") return stages.length;
  const path = route(row.service);
  const position = isStep(row.stage) ? path.indexOf(row.stage) : -1;
  // Submitting a question unlocks the next screen.
  const unlocked = position >= 0 ? group[path[position + 1] ?? "done"] + 1 : 1;
  return Math.min(Math.max(row.furthest, unlocked), stages.length);
}

export interface UtmGroup {
  value: string;
  started: number;
  /** Applications that reached each stage, index = stage. */
  funnel: number[];
  completed: number;
  contacted: number;
  negotiating: number;
  won: number;
  lost: number;
}

export function buildReport(
  rows: UtmRow[],
  dimension: Dimension,
  period: Period,
  now = Date.now(),
): UtmGroup[] {
  const since = period === "all" ? 0 : now - Number(period) * 24 * 60 * 60 * 1000;
  const groups = new Map<string, UtmGroup>();
  for (const row of rows) {
    if (since && Date.parse(row.created) < since) continue;
    const value = row.utm[dimension]?.trim() || NO_UTM;
    let g = groups.get(value);
    if (!g) {
      g = {
        value,
        started: 0,
        funnel: stages.map(() => 0),
        completed: 0,
        contacted: 0,
        negotiating: 0,
        won: 0,
        lost: 0,
      };
      groups.set(value, g);
    }
    g.started++;
    const peak = reached(row);
    for (let i = 0; i < peak; i++) g.funnel[i] = (g.funnel[i] ?? 0) + 1;
    if (row.status === "concluída") g.completed++;
    if (row.sales === "Contato iniciado") g.contacted++;
    if (row.sales === "Em negociação") g.negotiating++;
    if (row.sales === "Venda ganha") g.won++;
    if (row.sales === "Venda perdida") g.lost++;
  }
  return [...groups.values()].sort(
    (a, b) =>
      Number(a.value === NO_UTM) - Number(b.value === NO_UTM) ||
      b.started - a.started ||
      a.value.localeCompare(b.value),
  );
}

export function totals(groups: UtmGroup[]): UtmGroup {
  const t: UtmGroup = {
    value: "Total",
    started: 0,
    funnel: stages.map(() => 0),
    completed: 0,
    contacted: 0,
    negotiating: 0,
    won: 0,
    lost: 0,
  };
  for (const g of groups) {
    t.started += g.started;
    t.completed += g.completed;
    t.contacted += g.contacted;
    t.negotiating += g.negotiating;
    t.won += g.won;
    t.lost += g.lost;
    g.funnel.forEach((n, i) => (t.funnel[i] = (t.funnel[i] ?? 0) + n));
  }
  return t;
}
