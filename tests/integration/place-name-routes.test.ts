import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { GET as getDetail } from "@/app/api/place-names/[id]/route";
import { GET as getNearby } from "@/app/api/place-names/[id]/nearby/route";
import { GET as getRandom } from "@/app/api/place-names/random/route";
import { GET as getViewport, POST as postPlaceName } from "@/app/api/place-names/route";
import { createPrismaClient } from "@/infrastructure/database/prisma";

const TEST_PREFIX = "F004 interface";
const UNICODE_STORY = "यह स्मृति सार्वजनिक है。";
const client = createPrismaClient();

const postJson = (body: unknown) =>
  postPlaceName(
    new Request("http://localhost/api/place-names", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

describe("place-name Route Handlers", () => {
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

  it("creates duplicate-coordinate Unicode names with stable URLs", async () => {
    const input = {
      name: `${TEST_PREFIX} 长椅 🌿`,
      story: UNICODE_STORY,
      memoryDate: "2024-02-29",
      displayLatitude: 1.3005,
      displayLongitude: 103.8005,
      locationPrecision: "Approximate",
    };
    const first = await postJson(input);
    const second = await postJson({ ...input, name: `${TEST_PREFIX} second` });
    const firstBody = await first.json();
    const secondBody = await second.json();

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(firstBody.id).not.toBe(secondBody.id);
    expect(firstBody.detailUrl).toBe(`/place/${firstBody.id}`);
  });

  it("rejects malformed JSON and unknown fields with deterministic errors", async () => {
    const malformed = await postPlaceName(
      new Request("http://localhost/api/place-names", {
        method: "POST",
        body: "{",
      }),
    );
    const unknown = await postJson({
      name: "A name",
      displayLatitude: 1.3,
      displayLongitude: 103.8,
      locationPrecision: "Approximate",
      selectedLongitude: 103.81,
    });

    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "The request body must be valid JSON.",
        issues: [{ path: "request", message: "Invalid JSON." }],
      },
    });
    expect(unknown.status).toBe(400);
    expect(await unknown.json()).toMatchObject({
      error: { code: "VALIDATION_ERROR" },
    });
  });

  it("returns public allowlists for viewport, detail, Random, and nearby", async () => {
    const viewport = await getViewport(
      new Request(
        "http://localhost/api/place-names?minLatitude=1.3&maxLatitude=1.301&minLongitude=103.8&maxLongitude=103.801",
      ),
    );
    const viewportBody = await viewport.json();
    const label = viewportBody.items.find((item: { name: string }) =>
      item.name.startsWith(TEST_PREFIX),
    );
    const detail = await getDetail(new Request("http://localhost"), {
      params: Promise.resolve({ id: label.id }),
    });
    const detailBody = await detail.json();
    const random = await getRandom();
    const nearby = await getNearby(new Request("http://localhost"), {
      params: Promise.resolve({ id: label.id }),
    });

    expect(viewport.status).toBe(200);
    expect(Object.keys(label).sort()).toEqual(
      [
        "detailUrl",
        "displayLatitude",
        "displayLongitude",
        "id",
        "locationPrecision",
        "name",
      ].sort(),
    );
    expect(detail.status).toBe(200);
    expect(detailBody.item.name).toContain(TEST_PREFIX);
    expect(detailBody.item.story).toBe(UNICODE_STORY);
    expect(detailBody.item).not.toHaveProperty("updatedAt");
    expect((await random.json()).item).not.toHaveProperty("updatedAt");
    expect(nearby.status).toBe(200);
    expect((await nearby.json()).items.length).toBeGreaterThan(0);
  });

  it("validates viewport and path input", async () => {
    const viewport = await getViewport(
      new Request(
        "http://localhost/api/place-names?minLatitude=2&maxLatitude=1&minLongitude=103&maxLongitude=104",
      ),
    );
    const detail = await getDetail(new Request("http://localhost"), {
      params: Promise.resolve({ id: "not-a-uuid" }),
    });

    expect(viewport.status).toBe(400);
    expect(detail.status).toBe(400);
  });
});
