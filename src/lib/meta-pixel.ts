// Meta Pixel, loaded only after the visitor allows metrics (`valen_metrics`).
// It listens to the consent-gated `valen:analytics` events that the commercial page and the funnel
// already emit, so it never fires before consent and never runs on the team area (/admin, /auth).

export const META_PIXEL_ID = "29516610204632674";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

// Site event → Meta standard event. Events not listed go as custom events (trackCustom).
const STANDARD: Record<string, string> = {
  landing_view: "PageView",
  view: "PageView",
  contact_captured: "Lead",
  application_completed: "CompleteRegistration",
  whatsapp_click: "Contact",
};
// Too frequent or redundant to send to Meta.
const SKIP = new Set(["step_view", "step_completed", "application_start"]);

function load(): Fbq {
  if (window.fbq) return window.fbq;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq ??= fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
  fbq("init", META_PIXEL_ID);
  return fbq;
}

let lastPageView = "";

function onEvent(e: Event) {
  const detail = (e as CustomEvent<Record<string, string>>).detail;
  const event = detail?.["event"];
  if (!event || SKIP.has(event)) return;
  const fbq = load();
  const standard = STANDARD[event];
  if (standard === "PageView") {
    // landing_view can repeat when consent is given on the page; one PageView per address.
    const here = location.pathname + location.search;
    if (lastPageView === here) return;
    lastPageView = here;
    fbq("track", "PageView");
  } else if (standard) {
    const params: Record<string, string> = {};
    if (detail["selection"]) params["content_name"] = detail["selection"];
    // Same event_id as the server event (Conversions API), so Meta counts it once.
    const eventId = detail["event_id"];
    if (eventId) fbq("track", standard, params, { eventID: eventId });
    else fbq("track", standard, params);
  } else {
    // Only categorical props (never contact data) are sent by trackEvent / track.
    const { event: _name, event_id: _id, ...props } = detail;
    fbq("trackCustom", event, props);
  }
}

let installed = false;

/** Call once in the browser. */
export function installMetaPixel() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  rememberAdClick();
  window.addEventListener("valen:analytics", onEvent);
}

const FBCLID = "valen_fbclid";

function cookie(name: string) {
  const match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return match?.[1] ? decodeURIComponent(match[1]) : "";
}

/** Keeps the ad click id of this visit, so the funnel can attribute the lead to the ad. */
export function rememberAdClick() {
  if (typeof window === "undefined") return;
  const id = new URLSearchParams(location.search).get("fbclid");
  if (!id) return;
  try {
    sessionStorage.setItem(FBCLID, JSON.stringify({ id: id.slice(0, 400), at: Date.now() }));
  } catch {
    /* storage unavailable */
  }
}

/** Browser identifiers for the Conversions API; sent with the application, never stored. */
export function metaContext(consent: string | null) {
  let fbc = cookie("_fbc");
  if (!fbc)
    try {
      const saved = JSON.parse(sessionStorage.getItem(FBCLID) ?? "null") as {
        id?: string;
        at?: number;
      } | null;
      if (saved?.id) fbc = `fb.1.${saved.at ?? Date.now()}.${saved.id}`;
    } catch {
      /* no click id */
    }
  const fbp = cookie("_fbp");
  return {
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
    url: location.origin + location.pathname,
    consent: consent === "yes" || consent === "no" ? consent : ("unset" as const),
  };
}
