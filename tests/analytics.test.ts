import { afterEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/analytics/route";
import {
  getAnalyticsEvents,
  parseAnalyticsEvent,
  recordAnalyticsEvent,
  resetAnalyticsEvents,
  sanitizeAnalyticsProperties
} from "@/lib/analytics";

describe("analytics events", () => {
  afterEach(() => {
    resetAnalyticsEvents();
  });

  it("parses known events and sanitizes properties", () => {
    const parsed = parseAnalyticsEvent({
      event: "attempt_submitted",
      properties: {
        score: 92,
        nested: { nope: true },
        note: "x".repeat(300),
        empty: undefined
      }
    });

    expect(parsed).toEqual({
      event: "attempt_submitted",
      properties: {
        note: "x".repeat(256),
        score: 92
      }
    });
  });

  it("rejects unknown events", () => {
    expect(parseAnalyticsEvent({ event: "whatever" })).toBeNull();
  });

  it("stores recent analytics events in order", () => {
    recordAnalyticsEvent(
      { event: "puzzle_viewed", properties: { puzzleId: "p1" } },
      new Date("2026-06-05T00:00:00.000Z")
    );

    expect(getAnalyticsEvents()).toMatchObject([
      {
        createdAt: "2026-06-05T00:00:00.000Z",
        event: "puzzle_viewed",
        properties: { puzzleId: "p1" }
      }
    ]);
  });

  it("drops invalid property values", () => {
    expect(
      sanitizeAnalyticsProperties({
        action: "Buy",
        ok: true,
        nope: ["nested"],
        nothing: null
      })
    ).toEqual({
      action: "Buy",
      nothing: null,
      ok: true
    });
  });

  it("records valid events through the API route", async () => {
    const response = await POST(
      new Request("http://localhost/api/analytics", {
        method: "POST",
        body: JSON.stringify({
          event: "share_completed",
          properties: { method: "clipboard", puzzleId: "p1" }
        })
      })
    );

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ ok: true });
    expect(getAnalyticsEvents()).toMatchObject([
      {
        event: "share_completed",
        properties: { method: "clipboard", puzzleId: "p1" }
      }
    ]);
  });

  it("rejects invalid API events", async () => {
    const response = await POST(
      new Request("http://localhost/api/analytics", {
        method: "POST",
        body: JSON.stringify({ event: "bad_event" })
      })
    );

    expect(response.status).toBe(400);
    expect(getAnalyticsEvents()).toEqual([]);
  });
});
