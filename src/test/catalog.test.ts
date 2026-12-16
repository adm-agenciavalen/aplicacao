import { describe, expect, it } from "vitest";

import { funnelCounts } from "@/lib/admin.server";
import {
  applicationStatus,
  config,
  emptyData,
  errors,
  group,
  route,
  sanitize,
  stages,
} from "@/lib/catalog";
import { matches, toCsv, whatsapp, type Lead } from "@/lib/crm-model";

describe("funnel rules", () => {
  it("offers each project at R$ 2.999 à vista or 12x R$ 297 (total R$ 3.564), from R$ 3.999", () => {
    for (const p of Object.values(config.products)) {
      expect(p.original).toBe(3999);
      expect(p.cash).toBe(2999);
      expect(p.parts * p.installment).toBe(3564);
    }
  });

  it("asks about both projects only when both solutions were chosen", () => {
    expect(route("app")).toEqual([
      "start",
      "model",
      "ig",
      "experience",
      "goals",
      "service",
      "done",
    ]);
    expect(route("both")).toEqual(route("digital"));
  });

  it("requires full name, e-mail and WhatsApp with DDD to start", () => {
    const d = { ...emptyData(), name: "Ana", email: "ana@exemplo.com", phone: "(11) 91234-5678" };
    expect(errors("start", d)).toBe("Informe seu nome e sobrenome.");
    expect(errors("start", { ...d, name: "Ana Lima", phone: "11912345678" })).toBe(
      "Informe seu WhatsApp com DDD.",
    );
    expect(errors("start", { ...d, name: "Ana Lima" })).toBe("");
  });

  it("removes the offer entirely from every project path", () => {
    for (const service of ["app", "digital", "both"]) {
      expect(route(service)).not.toContain("offer");
      expect(route(service)).not.toContain("proof");
      expect(route(service).at(-1)).toBe("done");
    }
  });

  it("merges confirmation into stage five", () => {
    expect(stages).toHaveLength(5);
    expect(group.proof).toBe(4);
    expect(group.done).toBe(4);
  });

  it("completes on the last project answer without an extra submission", () => {
    const d = { ...emptyData(), service: "both" };
    expect(errors("proof", d)).toBe("");
    expect(applicationStatus("proof")).toBe("concluída");
    expect(applicationStatus("service", "app")).toBe("concluída");
    expect(applicationStatus("app", "app")).toBe("concluída");
    expect(applicationStatus("goals", "app")).toBe("em andamento");
  });

  it("drops unknown fields and answers of a project that was not chosen", () => {
    const d = sanitize({
      name: " Ana Lima ",
      service: "app",
      digital: "x",
      priority: "app",
      admin: true,
      utm: { utm_source: "ig", other: "x" },
    });
    expect(d).toMatchObject({ name: "Ana Lima", service: "app", utm: { utm_source: "ig" } });
    expect(d).not.toHaveProperty("digital");
    expect(d).not.toHaveProperty("priority");
    expect(d).not.toHaveProperty("admin");
  });
});

describe("crm rules", () => {
  it("shows a contact interested in both projects under each single project filter", () => {
    const r = { status: "concluída", service: "both", payment: "" };
    expect(matches(r, "app", "")).toBe(true);
    expect(matches(r, "digital", "unknown")).toBe(true);
    expect(matches({ ...r, service: "app" }, "both", "")).toBe(false);
    expect(matches(r, "", "", "em andamento")).toBe(false);
  });

  it("builds WhatsApp links only for Brazilian numbers with DDD", () => {
    expect(whatsapp("(11) 91234-5678")).toBe("https://wa.me/5511912345678");
    expect(whatsapp("1234")).toBe("");
  });

  it("neutralises spreadsheet formulas in the CSV export", () => {
    const lead = {
      ...emptyData(),
      id: "1",
      stage: "start",
      status: "em andamento",
      created: "",
      updated: "",
      sales_stage: "Novo contato",
      hidden_from_board: false,
      archived_at: null,
      name: "=SOMA(A1)",
    } satisfies Lead;
    expect(toCsv([lead]).split("\r\n")[1]).toMatch(/^"'=SOMA\(A1\)";/);
  });

  it("counts a finished application in all five stages and an open one up to the unlocked stage", () => {
    expect(
      funnelCounts([
        { furthest: 0, stage: "offer", status: "concluída", service: "app", quantity: 2 },
        { furthest: 0, stage: "goals", status: "em andamento", service: null, quantity: 1 },
      ]),
    ).toEqual([3, 3, 3, 2, 2]);
  });
});
