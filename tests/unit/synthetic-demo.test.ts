import { describe, expect, it } from "vitest";

import {
  assertDemoProfile,
  generateSyntheticDemoRecords,
  SYNTHETIC_DEMO_IDS,
} from "../../prisma/synthetic-demo";
import { createPlaceNameSchema } from "@/domain/place-names/place-name-validation";

describe("synthetic demo batch", () => {
  it("builds the deterministic 200/200/100 batch with stable reserved IDs", () => {
    const first = generateSyntheticDemoRecords();
    const second = generateSyntheticDemoRecords();

    expect(first).toEqual(second);
    expect(first).toHaveLength(500);
    expect(SYNTHETIC_DEMO_IDS).toEqual(first.map(({ id }) => id));
    expect(new Set(SYNTHETIC_DEMO_IDS).size).toBe(500);
    expect(SYNTHETIC_DEMO_IDS.every((id) => /^f0260000-0000-4000-8000-[0-9]{12}$/.test(id))).toBe(true);
    expect(first.filter(({ category }) => category === "absurd")).toHaveLength(200);
    expect(first.filter(({ category }) => category === "plausible")).toHaveLength(200);
    expect(first.filter(({ category }) => category === "random")).toHaveLength(100);
  });

  it("keeps every value validation-safe and uses varied Unicode and optional fields", () => {
    const records = generateSyntheticDemoRecords();
    const validationResults = records.map((record) => createPlaceNameSchema.safeParse({
      name: record.name,
      story: record.story ?? undefined,
      memoryDate: record.memoryDate?.toISOString().slice(0, 10),
      displayLatitude: record.displayLatitude,
      displayLongitude: record.displayLongitude,
      locationPrecision: record.locationPrecision,
    }));

    expect(validationResults.every(({ success }) => success)).toBe(true);
    expect(records.some(({ name }) => /[^\u0000-\u007f]/.test(name))).toBe(true);
    expect(records.some(({ story }) => story === null)).toBe(true);
    expect(records.some(({ story }) => story !== null)).toBe(true);
    expect(records.some(({ memoryDate }) => memoryDate === null)).toBe(true);
    expect(records.some(({ memoryDate }) => memoryDate !== null)).toBe(true);
    expect(records.filter(({ locationPrecision }) => locationPrecision === "Exact")).toHaveLength(250);
    expect(records.filter(({ locationPrecision }) => locationPrecision === "Approximate")).toHaveLength(250);
  });

  it("mixes five intentional dense public-area clusters with island-wide coverage", () => {
    const records = generateSyntheticDemoRecords();
    const dense = records.filter(({ distribution }) => distribution === "dense");
    const broad = records.filter(({ distribution }) => distribution === "broad");
    const coordinateCounts = new Map<string, number>();
    for (const record of records) {
      const key = `${record.displayLatitude},${record.displayLongitude}`;
      coordinateCounts.set(key, (coordinateCounts.get(key) ?? 0) + 1);
      expect(record.displayLatitude).toBeGreaterThanOrEqual(1.15);
      expect(record.displayLatitude).toBeLessThanOrEqual(1.48);
      expect(record.displayLongitude).toBeGreaterThanOrEqual(103.6);
      expect(record.displayLongitude).toBeLessThanOrEqual(104.05);
    }

    expect(dense).toHaveLength(320);
    expect(broad).toHaveLength(180);
    expect(new Set(dense.map(({ publicArea }) => publicArea)).size).toBe(5);
    expect(new Set(broad.map(({ publicArea }) => publicArea)).size).toBe(15);
    expect(Math.max(...coordinateCounts.values())).toBeGreaterThanOrEqual(8);
    expect(new Set(records.map(({ displayLatitude }) => displayLatitude)).size).toBeGreaterThan(150);
    expect(new Set(records.map(({ displayLongitude }) => displayLongitude)).size).toBeGreaterThan(150);
  });

  it("fails closed unless the explicit application profile is demo", () => {
    expect(() => assertDemoProfile("demo")).not.toThrow();
    expect(() => assertDemoProfile("real")).toThrow(/APP_DATA_PROFILE=demo/);
    expect(() => assertDemoProfile("")).toThrow(/APP_DATA_PROFILE=demo/);
  });
});
