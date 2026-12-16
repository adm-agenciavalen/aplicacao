import { describe, expect, it } from "vitest";

import { buildReport, NO_UTM, reached, totals, type UtmRow } from "@/lib/utm-report";

const now = Date.parse("2026-12-16T12:00:00Z");
const row = (p: Partial<UtmRow>): UtmRow => ({
  created: "2026-12-15T12:00:00Z",
  stage: "start",
  status: "em andamento",
  furthest: 2,
  service: null,
  sales: "Novo contato",
  utm: {},
  ...p,
});

describe("utm report", () => {
  it("counts a finished application in every stage", () => {
    expect(reached(row({ stage: "app", status: "concluída", service: "app", furthest: 5 }))).toBe(5);
    expect(reached(row({ stage: "start", furthest: 2 }))).toBe(2);
  });

  it("groups by the chosen UTM, keeps untagged last and adds sales", () => {
    const rows = [
      row({ utm: { utm_campaign: "black" }, status: "concluída", stage: "app", service: "app", sales: "Venda ganha" }),
      row({ utm: { utm_campaign: "black" } }),
      row({ utm: { utm_campaign: "remarketing" }, sales: "Em negociação" }),
      row({}),
      row({ utm: { utm_campaign: "antiga" }, created: "2026-10-01T00:00:00Z" }),
    ];
    const groups = buildReport(rows, "utm_campaign", "30", now);
    expect(groups.map((g) => g.value)).toEqual(["black", "remarketing", NO_UTM]);
    const black = groups[0]!;
    expect(black.started).toBe(2);
    expect(black.completed).toBe(1);
    expect(black.won).toBe(1);
    expect(black.funnel[0]).toBe(2);
    expect(black.funnel[4]).toBe(1);
    const sum = totals(groups);
    expect(sum.started).toBe(4);
    expect(sum.negotiating).toBe(1);
    expect(buildReport(rows, "utm_campaign", "all", now)).toHaveLength(4);
  });
});
