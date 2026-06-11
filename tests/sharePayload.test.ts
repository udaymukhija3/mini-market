import { describe, expect, it } from "vitest";
import { buildSharePayload } from "@/lib/sharePayload";

describe("buildSharePayload", () => {
  it("builds a native Web Share payload with the score text", () => {
    expect(buildSharePayload("Mini Market #12\n100/100")).toEqual({
      title: "Mini Market score",
      text: "Mini Market #12\n100/100"
    });
  });

  it("includes the current puzzle url when one is available", () => {
    expect(
      buildSharePayload("Mini Market #12\n100/100", "https://mini.market/market/today")
    ).toEqual({
      title: "Mini Market score",
      text: "Mini Market #12\n100/100",
      url: "https://mini.market/market/today"
    });
  });
});
