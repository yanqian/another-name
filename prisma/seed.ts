import { pathToFileURL } from "node:url";

import type { PrismaClient } from "../src/generated/prisma/client";
import { createPrismaClient } from "../src/infrastructure/database/prisma";

export const SINGAPORE_SEED_IDS = [
  "0d4be994-9481-4a36-bbc7-8e6d68be5011",
  "1fd28b85-f625-4934-a933-91d8e4454575",
  "28a81d7e-69bb-43ea-822e-ae5f63fe80c3",
  "3f003411-f3a9-4df0-9e44-4a9f98392843",
  "49bb4209-ab23-4a1e-b9d3-543ca3d49b4b",
  "5f236442-384f-4f28-948d-59814811afbc",
  "6682ce58-dc15-49d3-b4af-730ffbded959",
  "7faf20ce-229a-4855-acfb-1eefad725147",
] as const;

const seeds = [
  {
    id: SINGAPORE_SEED_IDS[0],
    name: "The Steps That Keep the Evening",
    story: "Where the river light lingers after everyone has gone home.",
    memoryDate: new Date("2024-06-18T00:00:00.000Z"),
    displayLatitude: 1.2897,
    displayLongitude: 103.8501,
    locationPrecision: "Exact" as const,
  },
  {
    id: SINGAPORE_SEED_IDS[1],
    name: "A Quiet Before Rain",
    story: "A patch of shade that always seems to know the weather first.",
    memoryDate: null,
    displayLatitude: 1.3141,
    displayLongitude: 103.8159,
    locationPrecision: "Approximate" as const,
  },
  {
    id: SINGAPORE_SEED_IDS[2],
    name: "The Long Way Home",
    story: "The path chosen when there is nowhere urgent to be.",
    memoryDate: new Date("2023-11-02T00:00:00.000Z"),
    displayLatitude: 1.2827,
    displayLongitude: 103.8642,
    locationPrecision: "Approximate" as const,
  },
  {
    id: SINGAPORE_SEED_IDS[3],
    name: "Bench for Unfinished Sentences",
    story: null,
    memoryDate: null,
    displayLatitude: 1.3051,
    displayLongitude: 103.8318,
    locationPrecision: "Exact" as const,
  },
  {
    id: SINGAPORE_SEED_IDS[4],
    name: "Wind Between Two Bridges",
    story: "The city briefly sounds like water instead of traffic.",
    memoryDate: null,
    displayLatitude: 1.2905,
    displayLongitude: 103.8543,
    locationPrecision: "Approximate" as const,
  },
  {
    id: SINGAPORE_SEED_IDS[5],
    name: "The Tree That Waits",
    story: "A meeting place remembered even when the meeting is not.",
    memoryDate: new Date("2022-08-14T00:00:00.000Z"),
    displayLatitude: 1.3118,
    displayLongitude: 103.8166,
    locationPrecision: "Exact" as const,
  },
  {
    id: SINGAPORE_SEED_IDS[6],
    name: "Borrowed Horizon",
    story: "A public edge of the island where the distance feels shared.",
    memoryDate: null,
    displayLatitude: 1.2496,
    displayLongitude: 103.8303,
    locationPrecision: "Approximate" as const,
  },
  {
    id: SINGAPORE_SEED_IDS[7],
    name: "Five Minutes of Blue",
    story: "A small waterfront interval between day and night.",
    memoryDate: null,
    displayLatitude: 1.2866,
    displayLongitude: 103.8602,
    locationPrecision: "Exact" as const,
  },
];

export async function seedPlaceNames(client: PrismaClient) {
  for (const seed of seeds) {
    await client.placeName.upsert({
      where: { id: seed.id },
      update: seed,
      create: seed,
    });
  }
}

async function main() {
  const client = createPrismaClient();

  try {
    await seedPlaceNames(client);
  } finally {
    await client.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
