import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { SINGAPORE_SEED_IDS, seedPlaceNames } from "../../prisma/seed";
import { createPrismaClient } from "@/infrastructure/database/prisma";
import { PrismaPlaceNameRepository } from "@/infrastructure/place-names/prisma-place-name-repository";

const TEST_NAMES = ["测试地点 🌿", "Duplicate coordinate"];
const client = createPrismaClient();
const repository = new PrismaPlaceNameRepository(client);

describe("PrismaPlaceNameRepository", () => {
  beforeAll(async () => {
    await client.$connect();
    await client.placeName.deleteMany({ where: { name: { in: TEST_NAMES } } });
  });

  afterAll(async () => {
    await client.placeName.deleteMany({ where: { name: { in: TEST_NAMES } } });
    await client.$disconnect();
  });

  it("round-trips Unicode and optional fields", async () => {
    const created = await repository.create({
      name: TEST_NAMES[0],
      story: "साझा स्मृति — shared memory",
      displayLatitude: 1.3001,
      displayLongitude: 103.8001,
      locationPrecision: "Approximate",
    });

    const found = await repository.findPublishedById(created.id);

    expect(found).toMatchObject({
      name: TEST_NAMES[0],
      story: "साझा स्मृति — shared memory",
      memoryDate: null,
      locationPrecision: "Approximate",
    });
  });

  it("permits duplicate coordinates and exposes published read boundaries", async () => {
    const coordinate = {
      displayLatitude: 1.3001,
      displayLongitude: 103.8001,
    };
    const duplicate = await repository.create({
      name: TEST_NAMES[1],
      memoryDate: new Date("2020-01-02T00:00:00.000Z"),
      ...coordinate,
      locationPrecision: "Exact",
    });
    const bounds = {
      minLatitude: 1.3,
      maxLatitude: 1.301,
      minLongitude: 103.8,
      maxLongitude: 103.801,
    };

    const viewport = await repository.findAllPublishedInViewport(bounds);
    const newest = await repository.findNewestPublishedInViewport(bounds);
    const candidates = await repository.findPublishedCandidatesNear(bounds);
    const random = await repository.findRandomPublished(() => 0);

    expect(viewport.filter((place) => TEST_NAMES.includes(place.name))).toHaveLength(2);
    expect(newest.filter((place) => TEST_NAMES.includes(place.name))).toHaveLength(2);
    expect(candidates.map((place) => place.id)).toContain(duplicate.id);
    expect(random).not.toBeNull();
  });

  it("seeds the fictional Singapore collection repeatably", async () => {
    await seedPlaceNames(client);
    await seedPlaceNames(client);

    const records = await client.placeName.findMany({
      where: { id: { in: [...SINGAPORE_SEED_IDS] } },
    });

    expect(records).toHaveLength(8);
    expect(new Set(records.map((record) => record.locationPrecision))).toEqual(
      new Set(["Exact", "Approximate"]),
    );
  });
});
