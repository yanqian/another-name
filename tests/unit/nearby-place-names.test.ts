import { describe, expect, it, vi } from "vitest";

import {
  findNearbyPlaceNames,
  NEARBY_RADIUS_METRES,
  NEARBY_RESULT_LIMIT,
} from "@/application/place-names/find-nearby-place-names";
import type { PlaceNameRepository } from "@/application/place-names/place-name-repository";
import {
  boundingBoxAround,
  haversineDistanceMetres,
} from "@/domain/locations/distance";
import {
  destinationCoordinate,
  type Coordinate,
} from "@/domain/locations/public-location";
import type { PlaceName } from "@/domain/place-names/place-name";

const centre: Coordinate = { latitude: 1.3, longitude: 103.8 };
const now = new Date("2026-01-01T00:00:00.000Z");

const placeAt = (id: string, distanceMetres: number): PlaceName => {
  const coordinate = destinationCoordinate(centre, distanceMetres, 0);
  return {
    id,
    name: id,
    story: null,
    memoryDate: null,
    displayLatitude: coordinate.latitude,
    displayLongitude: coordinate.longitude,
    locationPrecision: "Approximate",
    createdAt: now,
    updatedAt: now,
    publishedAt: now,
  };
};

const repositoryWith = (candidates: PlaceName[]) =>
  ({
    findPublishedCandidatesNear: vi.fn().mockResolvedValue(candidates),
  }) as unknown as PlaceNameRepository;

describe("public-coordinate distance rules", () => {
  it("handles identical and known coordinates", () => {
    expect(haversineDistanceMetres(centre, centre)).toBe(0);
    expect(
      haversineDistanceMetres(
        { latitude: 0, longitude: 0 },
        { latitude: 1, longitude: 0 },
      ),
    ).toBeCloseTo(111_195.08, 0);
  });

  it("creates a bounding box containing cardinal radius points", () => {
    const bounds = boundingBoxAround(centre, NEARBY_RADIUS_METRES);

    for (const bearing of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      const point = destinationCoordinate(centre, NEARBY_RADIUS_METRES, bearing);
      expect(point.latitude).toBeGreaterThanOrEqual(bounds.minLatitude - 1e-9);
      expect(point.latitude).toBeLessThanOrEqual(bounds.maxLatitude + 1e-9);
      expect(point.longitude).toBeGreaterThanOrEqual(bounds.minLongitude - 1e-9);
      expect(point.longitude).toBeLessThanOrEqual(bounds.maxLongitude + 1e-9);
    }
  });
});

describe("findNearbyPlaceNames", () => {
  it("includes a candidate exactly 300 metres away", async () => {
    const current = placeAt("current", 0);
    const results = await findNearbyPlaceNames(
      repositoryWith([placeAt("boundary", 300)]),
      current,
    );

    expect(results.map(({ placeName }) => placeName.id)).toEqual(["boundary"]);
  });

  it("includes 300 metres, excludes the current/outside entries, and limits neutrally", async () => {
    const current = placeAt("current", 0);
    const inside = Array.from({ length: 10 }, (_, index) =>
      placeAt(`inside-${String(index).padStart(2, "0")}`, 20 + index * 20),
    );
    const outside = placeAt("outside", 300.1);
    const repository = repositoryWith([
      outside,
      ...inside.toReversed(),
      current,
    ]);

    const results = await findNearbyPlaceNames(repository, current);

    expect(results).toHaveLength(NEARBY_RESULT_LIMIT);
    expect(results.map(({ placeName }) => placeName.id)).not.toContain("current");
    expect(results.map(({ placeName }) => placeName.id)).not.toContain("outside");
    expect(results.map(({ distanceMetres }) => distanceMetres)).toEqual(
      results.map(({ distanceMetres }) => distanceMetres).toSorted((a, b) => a - b),
    );
    expect(repository.findPublishedCandidatesNear).toHaveBeenCalledOnce();
  });

  it("uses stable ID ordering when distances are equal", async () => {
    const current = placeAt("current", 0);
    const repository = repositoryWith([
      placeAt("b", 100),
      placeAt("a", 100),
    ]);

    const results = await findNearbyPlaceNames(repository, current);

    expect(results.map(({ placeName }) => placeName.id)).toEqual(["a", "b"]);
  });
});
