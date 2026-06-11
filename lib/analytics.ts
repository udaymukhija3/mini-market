export const ANALYTICS_EVENTS = [
  "puzzle_viewed",
  "archive_opened",
  "answer_selected",
  "confidence_changed",
  "attempt_submitted",
  "share_completed"
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];
export type AnalyticsPropertyValue = string | number | boolean | null;
export type AnalyticsProperties = Record<string, AnalyticsPropertyValue>;

export type AnalyticsEventInput = {
  event: AnalyticsEventName;
  properties?: AnalyticsProperties;
};

export type StoredAnalyticsEvent = AnalyticsEventInput & {
  id: string;
  createdAt: string;
};

const MAX_EVENTS = 1_000;
const MAX_PROPERTIES = 20;
const MAX_PROPERTY_KEY_LENGTH = 64;
const MAX_STRING_VALUE_LENGTH = 256;

const globalForAnalytics = globalThis as typeof globalThis & {
  miniMarketAnalyticsEvents?: StoredAnalyticsEvent[];
};

const events =
  globalForAnalytics.miniMarketAnalyticsEvents ??
  (globalForAnalytics.miniMarketAnalyticsEvents = []);

export function isAnalyticsEventName(value: unknown): value is AnalyticsEventName {
  return (
    typeof value === "string" && ANALYTICS_EVENTS.includes(value as AnalyticsEventName)
  );
}

function sanitizePropertyValue(value: unknown): AnalyticsPropertyValue | undefined {
  if (typeof value === "string") return value.slice(0, MAX_STRING_VALUE_LENGTH);
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "boolean" || value === null) return value;
  return undefined;
}

export function sanitizeAnalyticsProperties(value: unknown): AnalyticsProperties {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value)
      .slice(0, MAX_PROPERTIES)
      .flatMap(([key, rawValue]) => {
        const cleanValue = sanitizePropertyValue(rawValue);
        const cleanKey = key.trim().slice(0, MAX_PROPERTY_KEY_LENGTH);

        return cleanKey && cleanValue !== undefined ? [[cleanKey, cleanValue]] : [];
      })
  );
}

export function parseAnalyticsEvent(value: unknown): AnalyticsEventInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const event = (value as { event?: unknown }).event;
  if (!isAnalyticsEventName(event)) return null;

  return {
    event,
    properties: sanitizeAnalyticsProperties(
      (value as { properties?: unknown }).properties
    )
  };
}

export function recordAnalyticsEvent(
  input: AnalyticsEventInput,
  now = new Date()
): StoredAnalyticsEvent {
  const event: StoredAnalyticsEvent = {
    id: crypto.randomUUID(),
    createdAt: now.toISOString(),
    event: input.event,
    properties: input.properties ?? {}
  };

  events.push(event);
  if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS);

  return event;
}

export function getAnalyticsEvents(): StoredAnalyticsEvent[] {
  return [...events];
}

export function resetAnalyticsEvents() {
  events.length = 0;
}
