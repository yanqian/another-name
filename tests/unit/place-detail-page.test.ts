import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("place detail page contract", () => {
  const page = read("../../src/app/place/[id]/page.tsx");
  const loading = read("../../src/app/place/[id]/loading.tsx");
  const notFound = read("../../src/app/place/[id]/not-found.tsx");
  const error = read("../../src/app/place/[id]/error.tsx");
  const map = read("../../src/components/map/PlaceContextMap.tsx");
  const styles = read("../../src/app/globals.css");

  it("loads detail and nearby data for the stable route and maps invalid or missing IDs to not-found", () => {
    expect(page).toContain("placeNameApplication.detail(id)");
    expect(page).toContain("placeNameApplication.nearby(id)");
    expect(page).toContain('error.code === "NOT_FOUND"');
    expect(page).toContain('error.code === "VALIDATION_ERROR"');
    expect(page).toContain("notFound()");
  });

  it("provides durable loading, error retry, and not-found states", () => {
    expect(loading).toContain("Listening for this name");
    expect(notFound).toContain("This name is not here");
    expect(error).toContain("Try again");
    expect(error).toContain("onClick={reset}");
  });

  it("uses only the public point in a compact attributed map and responsive focus styles", () => {
    expect(map).toContain("latitude, longitude");
    expect(map).toContain("attributionControl: { compact: false }");
    expect(map).not.toMatch(/original|privateCoordinate|selectedLatitude|selectedLongitude/);
    expect(styles).toContain(".place-context-map");
    expect(styles).toContain("@media (max-width: 720px)");
    expect(styles).toContain(":focus-visible");
  });
});
