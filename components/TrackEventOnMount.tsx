"use client";

import { useEffect } from "react";
import type { AnalyticsEventName, AnalyticsProperties } from "@/lib/analytics";
import { trackEvent } from "@/lib/clientAnalytics";

export function TrackEventOnMount({
  event,
  properties
}: {
  event: AnalyticsEventName;
  properties?: AnalyticsProperties;
}) {
  useEffect(() => {
    trackEvent(event, properties);
  }, [event, properties]);

  return null;
}
