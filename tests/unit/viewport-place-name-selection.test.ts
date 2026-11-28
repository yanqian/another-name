import { performance } from "node:perf_hooks";

import { describe, expect, it } from "vitest";

import { selectViewportPlaceNames } from "@/application/place-names/select-viewport-place-names";
import type { PlaceName, ViewportBounds } from "@/domain/place-names/place-name";

const bounds: ViewportBounds = {
  minLatitude: 1,
  maxLatitude: 2,
  minLongitude: 103,
  maxLongitude: 104,
};

const place = (
  index: number,
  latitude: number,
  longitude: number,
  publishedAt = new Date(index * 1_000),
): PlaceName => ({
  id: `viewport-${String(index).padStart(6, "0")}`,
  name: `Content must not rank ${510 - index}`,
  story: `Story ${index % 7}`,
  memoryDate: null,
  displayLatitude: latitude,
  displayLongitude: longitude,
  locationPrecision: "Exact",
  createdAt: publishedAt,
  updatedAt: publishedAt,
  publishedAt,
});

const adversarialCandidates = (count: number) =>
  Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / 30);
    const column = index % 30;
    return place(
      index,
      1.01 + row * 0.055,
      103.01 + column * 0.033,
      new Date((count - index) * 60_000),
    );
  });

describe("selectViewportPlaceNames", () => {
  it("is stable across input order, restarts, content, and timestamp changes", () => {
    const candidates = adversarialCandidates(510);
    const baseline = selectViewportPlaceNames(candidates, bounds, 200);
    const shuffled = candidates.map((_, index) => candidates[(index * 179) % 510]);
    const mutated = shuffled.map((candidate, index) => ({
      ...candidate,
      name: `Renamed ${index}`,
      story: index % 2 ? null : "Changed",
      createdAt: new Date(index),
      updatedAt: new Date(index + 1),
      publishedAt: new Date(index + 2),
    }));

    expect(baseline.items.map(({ id }) => id)).toEqual(
      selectViewportPlaceNames(mutated, bounds, 200).items.map(({ id }) => id),
    );
    expect(selectViewportPlaceNames(candidates, bounds, 200)).toEqual(baseline);
    expect(baseline).toMatchObject({ total: 510, returned: 200, partial: true });

    const latitudes = baseline.items.map(({ displayLatitude }) => displayLatitude);
    const longitudes = baseline.items.map(({ displayLongitude }) => displayLongitude);
    expect(Math.min(...latitudes)).toBeLessThan(1.25);
    expect(Math.max(...latitudes)).toBeGreaterThan(1.75);
    expect(Math.min(...longitudes)).toBeLessThan(103.25);
    expect(Math.max(...longitudes)).toBeGreaterThan(103.75);
  });

  it("treats seven-decimal coordinate groups as atomic soft-budget units", () => {
    const coLocated = Array.from({ length: 205 }, (_, index) =>
      place(index, 1.50000004, 103.50000004),
    );
    const selection = selectViewportPlaceNames(coLocated, bounds, 200);

    expect(selection).toMatchObject({ total: 205, returned: 205, partial: false });
    expect(selection.items.map(({ id }) => id)).toEqual(
      coLocated.map(({ id }) => id).sort(),
    );

    const triples = Array.from({ length: 250 }, (_, groupIndex) =>
      Array.from({ length: 3 }, (_, memberIndex) =>
        place(
          groupIndex * 3 + memberIndex,
          1.001 + Math.floor(groupIndex / 25) * 0.09,
          103.001 + (groupIndex % 25) * 0.039,
        ),
      )).flat();
    const overshoot = selectViewportPlaceNames(triples, bounds, 200);
    const selectedIds = new Set(overshoot.items.map(({ id }) => id));

    expect(overshoot.returned).toBe(201);
    expect(overshoot.returned).toBeLessThanOrEqual(202);
    for (let groupIndex = 0; groupIndex < 250; groupIndex += 1) {
      const selectedMembers = Array.from({ length: 3 }, (_, memberIndex) =>
        selectedIds.has(`viewport-${String(groupIndex * 3 + memberIndex).padStart(6, "0")}`),
      );
      expect(new Set(selectedMembers).size).toBe(1);
    }
  });

  it("honours inclusive bounds, clamps budgets, and reports complete results", () => {
    const candidates = [
      place(1, 1, 103),
      place(2, 2, 104),
      place(3, 0.999, 103.5),
    ];

    expect(selectViewportPlaceNames(candidates, bounds, 0)).toMatchObject({
      total: 2,
      returned: 1,
      partial: true,
    });
    expect(selectViewportPlaceNames(candidates, bounds, 500).items).toHaveLength(2);
  });

  it("selects 5,000 records deterministically within the recovery budget", () => {
    const candidates = Array.from({ length: 5_000 }, (_, index) =>
      place(
        index,
        1.001 + (Math.floor(index / 100) % 50) * 0.019,
        103.001 + (index % 100) * 0.0099,
      ),
    );
    const started = performance.now();
    const selection = selectViewportPlaceNames(candidates, bounds, 500);
    const elapsedMs = performance.now() - started;

    expect(selection).toMatchObject({ total: 5_000, returned: 500, partial: true });
    expect(elapsedMs).toBeLessThan(250);
    console.log(JSON.stringify({ f027SelectorRecords: 5_000, elapsedMs }));
  });
});
