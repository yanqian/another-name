import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { findNearbyPlaceNames } from "@/application/place-names/find-nearby-place-names";
import {
  destinationCoordinate,
  selectPublicLocation,
} from "@/domain/locations/public-location";
import { createPrismaClient } from "@/infrastructure/database/prisma";
import { PrismaPlaceNameRepository } from "@/infrastructure/place-names/prisma-place-name-repository";

const TEST_PREFIX = "F003 test";
const client = createPrismaClient();
const repository = new PrismaPlaceNameRepository(client);

describe("public location persistence and nearby integration", () => {
  beforeAll(async () => {
    await client.$connect();
    await client.placeName.deleteMany({
      where: { name: { startsWith: TEST_PREFIX } },
    });
  });

  afterAll(async () => {
    await client.placeName.deleteMany({
      where: { name: { startsWith: TEST_PREFIX } },
    });
    await client.$disconnect();
  });

  it("round-trips one generated public point unchanged and discovers only nearby public points", async () => {
    const publicLocation = selectPublicLocation(
      { latitude: 1.32, longitude: 103.82 },
      "Approximate",
      (() => {
        const values = [0.4, 0.2];
        return () => values.shift() ?? 0;
      })(),
    );
    const current = await repository.create({
      name: `${TEST_PREFIX} current`,
      ...publicLocation,
    });
    const nearCoordinate = destinationCoordinate(
      {
        latitude: current.displayLatitude,
        longitude: current.displayLongitude,
      },
      120,
      Math.PI / 3,
    );
    const outsideCoordinate = destinationCoordinate(
      {
        latitude: current.displayLatitude,
        longitude: current.displayLongitude,
      },
      301,
      Math.PI / 3,
    );
    const near = await repository.create({
      name: `${TEST_PREFIX} near`,
      displayLatitude: nearCoordinate.latitude,
      displayLongitude: nearCoordinate.longitude,
      locationPrecision: "Exact",
    });
    const outside = await repository.create({
      name: `${TEST_PREFIX} outside`,
      displayLatitude: outsideCoordinate.latitude,
      displayLongitude: outsideCoordinate.longitude,
      locationPrecision: "Approximate",
    });

    const reloaded = await repository.findPublishedById(current.id);
    const nearby = await findNearbyPlaceNames(repository, current);

    expect(reloaded).toMatchObject(publicLocation);
    expect(nearby.map(({ placeName }) => placeName.id)).toContain(near.id);
    expect(nearby.map(({ placeName }) => placeName.id)).not.toContain(current.id);
    expect(nearby.map(({ placeName }) => placeName.id)).not.toContain(outside.id);
  });
});
