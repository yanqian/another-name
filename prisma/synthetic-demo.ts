import { pathToFileURL } from "node:url";

import type { PrismaClient } from "../src/generated/prisma/client";
import { createPrismaClient } from "../src/infrastructure/database/prisma";

export type SyntheticDemoCategory = "absurd" | "plausible" | "random";

export type SyntheticDemoRecord = {
  id: string;
  category: SyntheticDemoCategory;
  name: string;
  story: string | null;
  memoryDate: Date | null;
  displayLatitude: number;
  displayLongitude: number;
  locationPrecision: "Exact" | "Approximate";
  distribution: "dense" | "broad";
  publicArea: string;
};

export type SyntheticDemoBatchSummary = {
  count: number;
  categories: Record<SyntheticDemoCategory, number>;
  createdAt: { earliest: Date; latest: Date } | null;
  publishedAt: { earliest: Date; latest: Date } | null;
};

const BATCH_SIZE = 500;
const ABSURD_COUNT = 200;
const PLAUSIBLE_COUNT = 200;
const DENSE_COUNT = 320;

const DENSE_PUBLIC_AREAS = [
  { name: "Marina Bay promenade", latitude: 1.2847, longitude: 103.8597 },
  { name: "Singapore Botanic Gardens", latitude: 1.3138, longitude: 103.8159 },
  { name: "East Coast Park", latitude: 1.3008, longitude: 103.9126 },
  { name: "Jurong Lake Gardens", latitude: 1.3384, longitude: 103.7296 },
  { name: "Punggol Waterway Park", latitude: 1.404, longitude: 103.9021 },
] as const;

const BROAD_PUBLIC_AREAS = [
  { name: "Fort Canning Park", latitude: 1.2955, longitude: 103.8468 },
  { name: "Bishan-Ang Mo Kio Park", latitude: 1.362, longitude: 103.8463 },
  { name: "HortPark", latitude: 1.2786, longitude: 103.8024 },
  { name: "Labrador Nature Reserve", latitude: 1.2663, longitude: 103.8023 },
  { name: "Pasir Ris Park", latitude: 1.3812, longitude: 103.9484 },
  { name: "Sembawang Park", latitude: 1.4617, longitude: 103.8368 },
  { name: "Woodlands Waterfront Park", latitude: 1.4511, longitude: 103.7803 },
  { name: "Lower Seletar Reservoir Park", latitude: 1.4143, longitude: 103.8346 },
  { name: "Bedok Reservoir Park", latitude: 1.3418, longitude: 103.9247 },
  { name: "Tampines Eco Green", latitude: 1.3651, longitude: 103.9487 },
  { name: "West Coast Park", latitude: 1.2903, longitude: 103.7652 },
  { name: "Changi Boardwalk", latitude: 1.3897, longitude: 103.9894 },
  { name: "Mount Faber Park", latitude: 1.2737, longitude: 103.8171 },
  { name: "Kallang Riverside Park", latitude: 1.3095, longitude: 103.8686 },
  { name: "Coney Island Park", latitude: 1.4097, longitude: 103.9239 },
] as const;

const ABSURD_OPENINGS = [
  "Ministry of",
  "Republic of",
  "Department for",
  "Embassy of",
  "Museum of",
  "Waiting Room for",
  "School of",
  "Parliament of",
  "Bureau of",
  "Observatory for",
  "Customs Office for",
  "Archive of",
  "Lost Property Desk for",
  "Weather Station for",
  "Emergency Exit from",
  "Night Shift at",
  "Committee for",
  "Institute of",
  "Quiet Tribunal of",
  "Temporary Capital of",
] as const;

const ABSURD_ENDINGS = [
  "Unclaimed Thunder",
  "Polite Pigeons",
  "Tuesday's Spare Moon",
  "Soup That Knows Too Much",
  "Escaped Escalators",
  "The Last Plastic Chair",
  "Borrowed Shadows",
  "Misplaced Gravity",
  "Rain on Annual Leave",
  "Clouds Awaiting Approval",
] as const;

const FICTIONAL_FIRST_NAMES = [
  "Aisha",
  "Arun",
  "Chloe",
  "Daniel",
  "Farah",
  "Hafiz",
  "Inez",
  "Jia Min",
  "Kavya",
  "Leon",
  "Mei",
  "Nadia",
  "Omar",
  "Priya",
  "Ravi",
  "Siti",
  "Tara",
  "Wei Lun",
  "Xinyi",
  "Zane",
] as const;

const PLAUSIBLE_MEMORIES = [
  "After-School Steps",
  "Rain Shelter",
  "Sunday Shortcut",
  "First Coffee Corner",
  "Evening Bus Stop",
  "Long-Walk Turn",
  "Quiet Lunch Table",
  "Blue-Hour Bench",
  "Before-Work Bridge",
  "Homeward Path",
] as const;

const RANDOM_ADJECTIVES = [
  "Amber",
  "Drifting",
  "Gentle",
  "Hidden",
  "Midnight",
  "Paper",
  "Silver",
  "Slow",
  "雨后的",
  "Senja",
  "மெதுவான",
] as const;

const RANDOM_NOUNS = [
  "Balcony",
  "Breeze",
  "Footpath",
  "Lantern",
  "Mango Tree",
  "Platform",
  "Puddle",
  "Sky",
  "Staircase",
  "Window",
  "回声",
  "நிழல்",
] as const;

const RANDOM_TURNS = [
  "Beyond the Rain",
  "Beside Still Water",
  "Before the Last Train",
  "Where Kites Rest",
  "Under Shared Shade",
  "After Everyone Leaves",
  "Between Two Songs",
  "Near the Long Way Home",
] as const;

const STORY_LINES = [
  "A fictional memory of waiting in a public place until the weather changed.",
  "Named for an ordinary walk that felt different on the way home.",
  "No real person or private address is represented by this synthetic story.",
  "A made-up landmark for testing how many equal memories a map can hold.",
  "这里只是一段虚构的公共空间记忆，用于演示。",
  "Cerita rekaan tentang angin petang di ruang awam.",
  "பொது இடத்தைப் பற்றிய கற்பனை நினைவு; சோதனைக்காக மட்டும்.",
] as const;

const stableUuid = (index: number) =>
  `f0260000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`;

const roundCoordinate = (value: number) => Number(value.toFixed(6));

const mulberry32 = (seed: number) => {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4_294_967_296;
  };
};

const locationFor = (index: number) => {
  if (index < DENSE_COUNT) {
    const area = DENSE_PUBLIC_AREAS[index % DENSE_PUBLIC_AREAS.length];
    if (Math.floor(index / DENSE_PUBLIC_AREAS.length) % 8 === 0) {
      return {
        latitude: area.latitude,
        longitude: area.longitude,
        distribution: "dense" as const,
        publicArea: area.name,
      };
    }

    const position = Math.floor(index / DENSE_PUBLIC_AREAS.length);
    const angle = ((position * 137.508 + (index % 5) * 29) * Math.PI) / 180;
    const radius = 0.00016 * (1 + (position % 7));
    return {
      latitude: roundCoordinate(area.latitude + Math.sin(angle) * radius),
      longitude: roundCoordinate(area.longitude + Math.cos(angle) * radius),
      distribution: "dense" as const,
      publicArea: area.name,
    };
  }

  const broadIndex = index - DENSE_COUNT;
  const area = BROAD_PUBLIC_AREAS[broadIndex % BROAD_PUBLIC_AREAS.length];
  const angle = ((broadIndex * 149.2) * Math.PI) / 180;
  const radius = 0.0007 + (broadIndex % 6) * 0.00042;
  return {
    latitude: roundCoordinate(area.latitude + Math.sin(angle) * radius),
    longitude: roundCoordinate(area.longitude + Math.cos(angle) * radius),
    distribution: "broad" as const,
    publicArea: area.name,
  };
};

const categoryFor = (index: number): SyntheticDemoCategory => {
  if (index < ABSURD_COUNT) return "absurd";
  if (index < ABSURD_COUNT + PLAUSIBLE_COUNT) return "plausible";
  return "random";
};

const nameFor = (index: number, random: () => number) => {
  const category = categoryFor(index);
  if (category === "absurd") {
    return `${ABSURD_OPENINGS[index % ABSURD_OPENINGS.length]} ${ABSURD_ENDINGS[Math.floor(index / ABSURD_OPENINGS.length)]}`;
  }
  if (category === "plausible") {
    const offset = index - ABSURD_COUNT;
    return `${FICTIONAL_FIRST_NAMES[offset % FICTIONAL_FIRST_NAMES.length]}'s ${PLAUSIBLE_MEMORIES[Math.floor(offset / FICTIONAL_FIRST_NAMES.length)]}`;
  }

  const adjective = RANDOM_ADJECTIVES[Math.floor(random() * RANDOM_ADJECTIVES.length)];
  const noun = RANDOM_NOUNS[Math.floor(random() * RANDOM_NOUNS.length)];
  const turn = RANDOM_TURNS[Math.floor(random() * RANDOM_TURNS.length)];
  return `${adjective} ${noun} ${turn}`;
};

export const generateSyntheticDemoRecords = (): SyntheticDemoRecord[] => {
  const random = mulberry32(0xf0262026);
  return Array.from({ length: BATCH_SIZE }, (_, index) => {
    const location = locationFor(index);
    const story = index % 4 === 0 ? null : STORY_LINES[index % STORY_LINES.length];
    const memoryDate = index % 3 === 0
      ? new Date(Date.UTC(2018 + (index % 8), index % 12, 1 + (index % 27)))
      : null;

    return {
      id: stableUuid(index),
      category: categoryFor(index),
      name: nameFor(index, random),
      story,
      memoryDate,
      displayLatitude: location.latitude,
      displayLongitude: location.longitude,
      locationPrecision: index % 2 === 0 ? "Exact" : "Approximate",
      distribution: location.distribution,
      publicArea: location.publicArea,
    };
  });
};

export const SYNTHETIC_DEMO_IDS = generateSyntheticDemoRecords().map(({ id }) => id);

export const assertDemoProfile = (profile = process.env.APP_DATA_PROFILE) => {
  if (profile !== "demo") {
    throw new Error(
      "Synthetic demo load and cleanup require APP_DATA_PROFILE=demo; refusing to change this database.",
    );
  }
};

const summarizeRecords = (
  records: Array<{ id: string; createdAt: Date; publishedAt: Date }>,
): SyntheticDemoBatchSummary => {
  if (records.length === 0) {
    return {
      count: 0,
      categories: { absurd: 0, plausible: 0, random: 0 },
      createdAt: null,
      publishedAt: null,
    };
  }

  const idCategory = new Map(
    generateSyntheticDemoRecords().map(({ id, category }) => [id, category]),
  );
  const categories = records.reduce<Record<SyntheticDemoCategory, number>>(
    (counts, record) => {
      const category = idCategory.get(record.id);
      if (category) counts[category] += 1;
      return counts;
    },
    { absurd: 0, plausible: 0, random: 0 },
  );
  const createdTimes = records.map(({ createdAt }) => createdAt.getTime());
  const publishedTimes = records.map(({ publishedAt }) => publishedAt.getTime());

  return {
    count: records.length,
    categories,
    createdAt: {
      earliest: new Date(Math.min(...createdTimes)),
      latest: new Date(Math.max(...createdTimes)),
    },
    publishedAt: {
      earliest: new Date(Math.min(...publishedTimes)),
      latest: new Date(Math.max(...publishedTimes)),
    },
  };
};

const readBatchSummary = async (client: PrismaClient) => {
  const records = await client.placeName.findMany({
    where: { id: { in: SYNTHETIC_DEMO_IDS } },
    select: { id: true, createdAt: true, publishedAt: true },
  });
  return summarizeRecords(records);
};

export const loadSyntheticDemoBatch = async (
  client: PrismaClient,
  profile = process.env.APP_DATA_PROFILE,
) => {
  assertDemoProfile(profile);
  const records = generateSyntheticDemoRecords();
  const data = records.map((record) => ({
    id: record.id,
    name: record.name,
    story: record.story,
    memoryDate: record.memoryDate,
    displayLatitude: record.displayLatitude,
    displayLongitude: record.displayLongitude,
    locationPrecision: record.locationPrecision,
  }));

  await client.$transaction([
    client.placeName.deleteMany({ where: { id: { in: SYNTHETIC_DEMO_IDS } } }),
    client.placeName.createMany({ data }),
  ]);

  return readBatchSummary(client);
};

export const clearSyntheticDemoBatch = async (
  client: PrismaClient,
  profile = process.env.APP_DATA_PROFILE,
) => {
  assertDemoProfile(profile);
  const before = await readBatchSummary(client);
  const deleted = await client.placeName.deleteMany({
    where: { id: { in: SYNTHETIC_DEMO_IDS } },
  });
  return { before, deleted: deleted.count };
};

const formatWindow = (
  label: string,
  window: { earliest: Date; latest: Date } | null,
) => window
  ? `${label}: ${window.earliest.toISOString()} .. ${window.latest.toISOString()}`
  : `${label}: empty`;

const printSummary = (verb: "Loaded" | "Removed", summary: SyntheticDemoBatchSummary) => {
  console.log(`${verb} synthetic demo records: ${summary.count}`);
  console.log(
    `Composition: absurd=${summary.categories.absurd} plausible=${summary.categories.plausible} random=${summary.categories.random}`,
  );
  console.log(formatWindow("createdAt UTC window", summary.createdAt));
  console.log(formatWindow("publishedAt UTC window", summary.publishedAt));
  console.log(`Reserved IDs: ${SYNTHETIC_DEMO_IDS[0]} .. ${SYNTHETIC_DEMO_IDS.at(-1)}`);
};

async function main() {
  const action = process.argv[2];
  if (action !== "load" && action !== "clear") {
    throw new Error("Usage: synthetic-demo.ts <load|clear>");
  }

  assertDemoProfile();
  const client = createPrismaClient();
  try {
    if (action === "load") {
      printSummary("Loaded", await loadSyntheticDemoBatch(client));
    } else {
      const result = await clearSyntheticDemoBatch(client);
      printSummary("Removed", result.before);
      console.log(`Deleted reserved records: ${result.deleted}`);
    }
  } finally {
    await client.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
