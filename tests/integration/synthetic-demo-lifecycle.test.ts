import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  clearSyntheticDemoBatch,
  generateSyntheticDemoRecords,
  loadSyntheticDemoBatch,
  SYNTHETIC_DEMO_IDS,
} from "../../prisma/synthetic-demo";
import { SINGAPORE_SEED_IDS, seedPlaceNames } from "../../prisma/seed";
import { createPrismaClient } from "@/infrastructure/database/prisma";

const UNRELATED_ID = "e0260000-0000-4000-8000-000000000001";
const isolated = Boolean(
  process.env.TEST_DATABASE_URL &&
  process.env.DATABASE_URL === process.env.TEST_DATABASE_URL,
);
const describeIsolated = isolated ? describe : describe.skip;
const client = createPrismaClient();

describeIsolated("synthetic demo database lifecycle", () => {
  beforeAll(async () => {
    await client.$connect();
    await clearSyntheticDemoBatch(client, "demo");
    await seedPlaceNames(client);
    await client.placeName.upsert({
      where: { id: UNRELATED_ID },
      update: { name: "Unrelated test record" },
      create: {
        id: UNRELATED_ID,
        name: "Unrelated test record",
        story: null,
        memoryDate: null,
        displayLatitude: 1.3521,
        displayLongitude: 103.8198,
        locationPrecision: "Exact",
      },
    });
  });

  afterAll(async () => {
    await clearSyntheticDemoBatch(client, "demo");
    await client.placeName.deleteMany({ where: { id: UNRELATED_ID } });
    await client.$disconnect();
  });

  it("loads, restores, audits, and removes exactly the reserved 500 records", async () => {
    const first = await loadSyntheticDemoBatch(client, "demo");
    expect(first.count).toBe(500);
    expect(first.categories).toEqual({ absurd: 200, plausible: 200, random: 100 });
    expect(first.createdAt?.earliest.toISOString()).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(first.createdAt?.latest.getTime()).toBeGreaterThanOrEqual(first.createdAt?.earliest.getTime() ?? 0);
    expect(first.publishedAt).not.toBeNull();

    await client.placeName.update({
      where: { id: SYNTHETIC_DEMO_IDS[0] },
      data: { name: "Changed between idempotent loads" },
    });
    const second = await loadSyntheticDemoBatch(client, "demo");
    const records = await client.placeName.findMany({
      where: { id: { in: SYNTHETIC_DEMO_IDS } },
      select: { id: true, name: true },
    });
    expect(second.count).toBe(500);
    expect(records).toHaveLength(500);
    expect(records.find(({ id }) => id === SYNTHETIC_DEMO_IDS[0])?.name).toBe(
      generateSyntheticDemoRecords()[0].name,
    );

    const cleared = await clearSyntheticDemoBatch(client, "demo");
    expect(cleared.before.count).toBe(500);
    expect(cleared.deleted).toBe(500);
    expect(await client.placeName.count({ where: { id: { in: SYNTHETIC_DEMO_IDS } } })).toBe(0);
    expect(await client.placeName.count({ where: { id: { in: [...SINGAPORE_SEED_IDS] } } })).toBe(8);
    expect(await client.placeName.findUnique({ where: { id: UNRELATED_ID } })).not.toBeNull();
  });

  it("rejects load and cleanup before touching a non-demo profile", async () => {
    await expect(loadSyntheticDemoBatch(client, "real")).rejects.toThrow(/APP_DATA_PROFILE=demo/);
    await expect(clearSyntheticDemoBatch(client, "real")).rejects.toThrow(/APP_DATA_PROFILE=demo/);
    expect(await client.placeName.findUnique({ where: { id: UNRELATED_ID } })).not.toBeNull();
  });
});

