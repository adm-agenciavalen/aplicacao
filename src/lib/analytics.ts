// Consent-gated events shared by the commercial page; the funnel uses the same choice and event names.
export const METRICS_KEY = "valen_metrics";
export const INTEREST_KEY = "valen_interest";

export function metricsChoice(): "yes" | "no" | null {
  try {
    const value = localStorage.getItem(METRICS_KEY);
    return value === "yes" || value === "no" ? value : null;
  } catch {
    return null;
  }
}

/** Pushes `valen_<event>` to dataLayer (Google Tag Manager, GA, Meta Pixel via GTM) only after consent. */
export function trackEvent(event: string, props: Record<string, string> = {}) {
  if (metricsChoice() !== "yes") return;
  const w = window as unknown as { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push({ event: "valen_" + event, ...props });
  window.dispatchEvent(new CustomEvent("valen:analytics", { detail: { event, ...props } }));
}
