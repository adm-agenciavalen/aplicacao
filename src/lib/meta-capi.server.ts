import { createHash } from "node:crypto";

import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";

import { META_PIXEL_ID } from "./meta-pixel";

/**
 * Meta Conversions API (server events). Enabled only when META_CAPI_TOKEN is set (the dataset's
 * access token from Events Manager). Optional: META_TEST_EVENT_CODE (Test Events tool) and
 * META_GRAPH_VERSION (default v24.0). Events share event_id with the browser Pixel, so Meta
 * counts each one once.
 */
export interface CapiEvent {
  name: "Lead" | "CompleteRegistration";
  eventId: string;
  applicationId: string;
  email?: string | undefined;
  phone?: string | undefined;
  name_?: string | undefined;
  fbp?: string | undefined;
  fbc?: string | undefined;
  url?: string | undefined;
  service?: string | undefined;
}

const sha = (value: string) => createHash("sha256").update(value).digest("hex");

/** Brazilian numbers are stored masked, e.g. (11) 98765-4321 → 5511987654321. */
function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("55") && digits.length >= 12 ? digits : "55" + digits;
}

function firstName(raw: string) {
  return (raw.trim().split(/\s+/)[0] ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z]/g, "");
}

export async function sendCapiEvent(e: CapiEvent): Promise<void> {
  const token = process.env["META_CAPI_TOKEN"];
  if (!token) return;
  const version = process.env["META_GRAPH_VERSION"] || "v24.0";
  const testCode = process.env["META_TEST_EVENT_CODE"];

  const userData: Record<string, unknown> = { external_id: [sha(e.applicationId)] };
  const email = e.email?.trim().toLowerCase();
  if (email) userData["em"] = [sha(email)];
  const phone = e.phone ? normalizePhone(e.phone) : "";
  if (phone) userData["ph"] = [sha(phone)];
  const fn = e.name_ ? firstName(e.name_) : "";
  if (fn) userData["fn"] = [sha(fn)];
  userData["country"] = [sha("br")];
  if (e.fbp) userData["fbp"] = e.fbp;
  if (e.fbc) userData["fbc"] = e.fbc;
  const ip = getRequestIP({ xForwardedFor: true });
  if (ip) userData["client_ip_address"] = ip;
  const ua = getRequestHeader("user-agent");
  if (ua) userData["client_user_agent"] = ua;

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: e.name,
        event_time: Math.floor(Date.now() / 1000),
        event_id: e.eventId,
        action_source: "website",
        event_source_url: e.url || undefined,
        user_data: userData,
        custom_data: e.service ? { content_name: e.service } : undefined,
      },
    ],
  };
  if (testCode) body["test_event_code"] = testCode;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(
      `https://graph.facebook.com/${version}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );
    if (!response.ok)
      console.error("Meta CAPI", e.name, response.status, (await response.text()).slice(0, 300));
  } catch (error) {
    console.error("Meta CAPI", e.name, error instanceof Error ? error.message : error);
  } finally {
    clearTimeout(timer);
  }
}
