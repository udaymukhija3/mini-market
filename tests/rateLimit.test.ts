import { afterEach, describe, expect, it } from "vitest";
import {
  checkAttemptSubmissionRateLimit,
  checkRateLimit,
  resetRateLimits
} from "@/lib/rateLimit";

describe("rate limiting", () => {
  afterEach(() => {
    resetRateLimits();
  });

  it("blocks requests after the fixed-window limit is used", () => {
    const options = { limit: 2, windowMs: 10_000 };

    expect(checkRateLimit("subject", options, 1_000)).toMatchObject({
      allowed: true,
      remaining: 1
    });
    expect(checkRateLimit("subject", options, 2_000)).toMatchObject({
      allowed: true,
      remaining: 0
    });
    expect(checkRateLimit("subject", options, 3_000)).toMatchObject({
      allowed: false,
      retryAfterSeconds: 8
    });
  });

  it("resets after the window expires", () => {
    const options = { limit: 1, windowMs: 10_000 };

    expect(checkRateLimit("subject", options, 1_000).allowed).toBe(true);
    expect(checkRateLimit("subject", options, 2_000).allowed).toBe(false);
    expect(checkRateLimit("subject", options, 11_000)).toMatchObject({
      allowed: true,
      remaining: 0
    });
  });

  it("limits attempt submissions per puzzle and subject", () => {
    for (let i = 0; i < 12; i++) {
      expect(
        checkAttemptSubmissionRateLimit({
          puzzleId: "puzzle-a",
          subject: "session:one",
          now: 1_000
        }).allowed
      ).toBe(true);
    }

    expect(
      checkAttemptSubmissionRateLimit({
        puzzleId: "puzzle-a",
        subject: "session:one",
        now: 1_000
      }).allowed
    ).toBe(false);
    expect(
      checkAttemptSubmissionRateLimit({
        puzzleId: "puzzle-b",
        subject: "session:one",
        now: 1_000
      }).allowed
    ).toBe(true);
  });
});
