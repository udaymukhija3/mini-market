import { describe, expect, it } from "vitest";
import { GET as getArchive } from "@/app/api/market/archive/route";
import { GET as getToday } from "@/app/api/market/today/route";

describe("market API routes", () => {
  it("today returns a public puzzle and never leaks the answer", async () => {
    const body = await getToday().json();

    expect(body.id).toBeTruthy();
    expect(body.prompt.signals.length).toBeGreaterThan(0);
    expect(typeof body.prompt.price).toBe("number");
    // The solution and explanation must stay server-side until a player submits.
    expect("solution" in body).toBe(false);
    expect("explanation" in body).toBe(false);
  });

  it("archive returns public puzzles without answers", async () => {
    const body = await getArchive().json();

    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    for (const puzzle of body) {
      expect("solution" in puzzle).toBe(false);
      expect("explanation" in puzzle).toBe(false);
    }
  });
});
