import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { allSteps, applicationStatus, errors, group, isStep, route, sanitize } from "./catalog";

const id = z.string().regex(/^[a-f0-9-]{36}$/);
const saveInput = z
  .object({
    id,
    key: id,
    stage: z.string().max(20),
    data: z.record(z.string(), z.unknown()),
    // Browser context for the Meta Conversions API; never stored.
    meta: z
      .object({
        fbp: z.string().max(200).optional(),
        fbc: z.string().max(500).optional(),
        url: z.string().max(500).optional(),
        consent: z.enum(["yes", "no", "unset"]),
      })
      .optional(),
  })
  .refine((v) => JSON.stringify(v).length <= 24000);

export interface SaveResult {
  ok: boolean;
  status: string;
  message: string;
}
const failed = (message = ""): SaveResult => ({ ok: false, status: "", message });

// Public by design: visitors are not signed in. The application's random credential, stored only
// as a hash, is what lets the same visitor keep updating their own application.
export const saveApplication = createServerFn({ method: "POST" })
  .inputValidator((d) => saveInput.parse(d))
  .handler(async ({ data }): Promise<SaveResult> => {
    const d = sanitize(data.data);
    const steps = route(d.service);
    const index = isStep(data.stage) ? steps.indexOf(data.stage) : -1;
    if (index < 0 || data.stage === "done") return failed();
    for (const step of steps.slice(0, index + 1)) {
      const message = errors(step, d);
      if (message) return failed(message);
    }
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.key));
    const token = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join(
      "",
    );
    const status = applicationStatus(steps[index] ?? "start", d.service);
    const next = steps[index + 1] ?? "done";
    let result: string;
    try {
      const { saveApplicationRow } = await import("./funnel.server");
      result = await saveApplicationRow({
        id: data.id,
        token,
        payload: d,
        stage: data.stage,
        status,
        furthest: group[next] + 1,
      });
    } catch (error) {
      console.error("save_application failed", error);
      return failed();
    }
    if (result !== "saved") return failed();
    // Lead when contact is first captured, CompleteRegistration when the application completes.
    // Skipped when the visitor explicitly refused metrics.
    if (data.meta && data.meta.consent !== "no") {
      const name =
        data.stage === "start" ? "Lead" : status === "concluída" ? "CompleteRegistration" : null;
      if (name) {
        const { sendCapiEvent } = await import("./meta-capi.server");
        await sendCapiEvent({
          name,
          eventId: `${data.id}.${name === "Lead" ? "lead" : "complete"}`,
          applicationId: data.id,
          email: d.email,
          phone: d.phone,
          name_: d.name,
          fbp: data.meta.fbp,
          fbc: data.meta.fbc,
          url: data.meta.url,
          service: d.service,
        });
      }
    }
    return { ok: true, status, message: "" };
  });

const viewInput = z.object({
  visit: z.string().regex(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/),
  step: z.enum(allSteps as [string, ...string[]]),
  sequence: z.number().int().min(1).max(1e9),
  consent: z.literal(true),
});

// Public by design; only stores which screen a consenting visit reached, never contact data.
export const recordView = createServerFn({ method: "POST" })
  .inputValidator((d) => viewInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { recordFunnelView } = await import("./funnel.server");
      await recordFunnelView(data.visit, data.step, data.sequence);
      return { ok: true };
    } catch (error) {
      console.error("record_funnel_view failed", error);
      return { ok: false };
    }
  });
