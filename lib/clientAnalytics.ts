import type { AnalyticsEventName, AnalyticsProperties } from "@/lib/analytics";

export function trackEvent(
  event: AnalyticsEventName,
  properties: AnalyticsProperties = {}
) {
  if (typeof window === "undefined") return;

  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, properties }),
    keepalive: true
  }).catch(() => undefined);
}
