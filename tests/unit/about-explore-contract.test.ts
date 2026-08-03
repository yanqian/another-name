import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const about = readFileSync(new URL("../../src/app/about/page.tsx", import.meta.url), "utf8");
const explore = readFileSync(new URL("../../src/components/place-names/ExplorePlaceNames.tsx", import.meta.url), "utf8");

describe("About and Explore artwork contract", () => {
  it("states coexistence, equality, and complete unexplained acts", () => {
    expect(about).toContain("Official names tell one story. Personal names can tell another.");
    expect(about).toContain("each with equal standing");
    expect(about).toContain("A short name needs no story to justify itself");
  });

  it("keeps social and ranking mechanics out of both surfaces", () => {
    const surface = `${about}\n${explore}`.toLowerCase();
    for (const forbidden of ["likes", "follows", "comments", "trending", "popularity", "dashboard"]) expect(surface).not.toContain(forbidden);
    expect(explore).toContain("Current map area");
    expect(explore).toContain("Newest");
    expect(explore).toContain("Random");
  });
});
