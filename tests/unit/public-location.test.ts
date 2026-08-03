import { describe, expect, it } from "vitest";

import { haversineDistanceMetres } from "@/domain/locations/distance";
import {
  APPROXIMATE_MAX_METRES,
  APPROXIMATE_MIN_METRES,
  locationPrecisionWording,
  selectPublicLocation,
} from "@/domain/locations/public-location";

const singapore = { latitude: 1.29027, longitude: 103.851959 };

const sequence = (...values: number[]) => {
  let index = 0;
  return () => values[index++] ?? values.at(-1) ?? 0;
};

describe("public location selection", () => {
  it("preserves the confirmed map point for Exact selection", () => {
    expect(selectPublicLocation(singapore, "Exact")).toEqual({
      displayLatitude: singapore.latitude,
      displayLongitude: singapore.longitude,
      locationPrecision: "Exact",
    });
  });

  it("produces deterministic public-only Approximate output", () => {
    const first = selectPublicLocation(
      singapore,
      "Approximate",
      sequence(0.25, 0.75),
    );
    const second = selectPublicLocation(
      singapore,
      "Approximate",
      sequence(0.25, 0.75),
    );

    expect(first).toEqual(second);
    expect(Object.keys(first).sort()).toEqual([
      "displayLatitude",
      "displayLongitude",
      "locationPrecision",
    ]);
  });

  it("keeps Approximate offsets within the 80–150 metre annulus", () => {
    for (const radialSample of [0, 0.25, 0.5, 0.75, 1 - Number.EPSILON]) {
      const selected = selectPublicLocation(
        singapore,
        "Approximate",
        sequence(radialSample, 0.375),
      );
      const distance = haversineDistanceMetres(singapore, {
        latitude: selected.displayLatitude,
        longitude: selected.displayLongitude,
      });

      expect(distance).toBeGreaterThanOrEqual(APPROXIMATE_MIN_METRES - 1e-6);
      expect(distance).toBeLessThanOrEqual(APPROXIMATE_MAX_METRES + 1e-6);
      expect(selected.displayLatitude).toBeGreaterThanOrEqual(-90);
      expect(selected.displayLatitude).toBeLessThanOrEqual(90);
      expect(selected.displayLongitude).toBeGreaterThanOrEqual(-180);
      expect(selected.displayLongitude).toBeLessThan(180);
    }
  });

  it("samples radius uniformly by annular area", () => {
    const squaredDistances = Array.from({ length: 1_000 }, (_, index) => {
      const selected = selectPublicLocation(
        singapore,
        "Approximate",
        sequence((index + 0.5) / 1_000, 0),
      );
      const distance = haversineDistanceMetres(singapore, {
        latitude: selected.displayLatitude,
        longitude: selected.displayLongitude,
      });
      return distance ** 2;
    });
    const meanSquaredDistance =
      squaredDistances.reduce((sum, value) => sum + value, 0) /
      squaredDistances.length;
    const expected =
      (APPROXIMATE_MIN_METRES ** 2 + APPROXIMATE_MAX_METRES ** 2) / 2;

    expect(meanSquaredDistance).toBeCloseTo(expected, 5);
  });

  it("rejects invalid random sources", () => {
    for (const value of [-0.1, 1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() =>
        selectPublicLocation(singapore, "Approximate", () => value),
      ).toThrow(RangeError);
    }
  });

  it("exposes clear precision wording without a GPS claim", () => {
    expect(locationPrecisionWording("Exact")).toContain("confirmed on the map");
    expect(locationPrecisionWording("Approximate")).toContain("80–150 metres");
  });
});
