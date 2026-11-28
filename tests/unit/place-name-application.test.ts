import { describe, expect, it, vi } from "vitest";

import { PlaceNameApplication } from "@/application/place-names/place-name-application";
import type { PlaceNameRepository } from "@/application/place-names/place-name-repository";
import type { PlaceName } from "@/domain/place-names/place-name";

const id = "11111111-1111-4111-8111-111111111111";
const now = new Date("2026-01-02T03:04:05.000Z");
const place: PlaceName = {
  id,
  name: "树下的五分钟 🌿",
  story: null,
  memoryDate: null,
  displayLatitude: 1.3,
  displayLongitude: 103.8,
  locationPrecision: "Approximate",
  createdAt: now,
  updatedAt: new Date("2026-01-03T00:00:00.000Z"),
  publishedAt: now,
};

const repository = (overrides: Partial<PlaceNameRepository> = {}) =>
  ({
    create: vi.fn().mockResolvedValue(place),
    findPublishedById: vi.fn().mockResolvedValue(place),
    findAllPublishedInViewport: vi.fn().mockResolvedValue([place]),
    findNewestPublishedInViewport: vi.fn().mockResolvedValue([place]),
    findRandomPublished: vi.fn().mockResolvedValue(place),
    findPublishedCandidatesNear: vi.fn().mockResolvedValue([]),
    ...overrides,
  }) as PlaceNameRepository;

describe("PlaceNameApplication", () => {
  it("validates Unicode creation and returns a stable detail URL", async () => {
    const application = new PlaceNameApplication(repository());
    const result = await application.create({
      name: place.name,
      displayLatitude: place.displayLatitude,
      displayLongitude: place.displayLongitude,
      locationPrecision: place.locationPrecision,
    });

    expect(result).toEqual({ id, detailUrl: `/place/${id}` });
  });

  it("rejects invalid and undeclared creation fields deterministically", async () => {
    const application = new PlaceNameApplication(repository());

    await expect(
      application.create({
        name: "A name",
        displayLatitude: 1.3,
        displayLongitude: 103.8,
        locationPrecision: "Approximate",
        selectedLatitude: 1.31,
      }),
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      status: 400,
      issues: [{ path: "request", message: "Unexpected field." }],
    });
  });

  it("returns empty viewport and Random shapes", async () => {
    const application = new PlaceNameApplication(
      repository({
        findAllPublishedInViewport: vi.fn().mockResolvedValue([]),
        findRandomPublished: vi.fn().mockResolvedValue(null),
      }),
    );

    await expect(
      application.viewport({
        minLatitude: "1",
        maxLatitude: "2",
        minLongitude: "103",
        maxLongitude: "104",
      }),
    ).resolves.toEqual({ items: [], total: 0, returned: 0, partial: false });
    await expect(application.random()).resolves.toEqual({ item: null });
  });

  it("projects a documented detail allowlist", async () => {
    const application = new PlaceNameApplication(repository());
    const { item } = await application.detail(id);

    expect(Object.keys(item).sort()).toEqual(
      [
        "createdAt",
        "detailUrl",
        "displayLatitude",
        "displayLongitude",
        "id",
        "locationPrecision",
        "locationPrecisionWording",
        "memoryDate",
        "name",
        "publishedAt",
        "story",
      ].sort(),
    );
    expect(item).not.toHaveProperty("updatedAt");
  });

  it("returns bounded full public details for text exploration", async () => {
    const findNewestPublishedInViewport = vi.fn().mockResolvedValue([
      { ...place, story: "यह कहानी सार्वजनिक है。" },
    ]);
    const application = new PlaceNameApplication(repository({ findNewestPublishedInViewport }));
    const result = await application.explore({
      minLatitude: "-90", maxLatitude: "90", minLongitude: "-180", maxLongitude: "180", limit: "500",
    });

    expect(findNewestPublishedInViewport).toHaveBeenCalledWith(expect.any(Object), { limit: 40 });
    expect(result.items[0].story).toBe("यह कहानी सार्वजनिक है。");
    expect(result.items[0]).not.toHaveProperty("updatedAt");
  });

  it("reports not-found and repository failures without swallowing them", async () => {
    const missing = new PlaceNameApplication(
      repository({ findPublishedById: vi.fn().mockResolvedValue(null) }),
    );
    const failing = new PlaceNameApplication(
      repository({ create: vi.fn().mockRejectedValue(new Error("database down")) }),
    );

    await expect(missing.detail(id)).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
    await expect(
      failing.create({
        name: "A name",
        displayLatitude: 1.3,
        displayLongitude: 103.8,
        locationPrecision: "Exact",
      }),
    ).rejects.toEqual(
      expect.objectContaining({
        code: "SERVER_ERROR",
        status: 500,
        message: "We could not place this name. Please try again.",
      }),
    );
  });
});
