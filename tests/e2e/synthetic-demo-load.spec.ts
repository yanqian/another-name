import { expect, test } from "@playwright/test";

import {
  clearSyntheticDemoBatch,
  generateSyntheticDemoRecords,
  loadSyntheticDemoBatch,
  SYNTHETIC_DEMO_IDS,
} from "../../prisma/synthetic-demo";
import { createPrismaClient } from "../../src/infrastructure/database/prisma";

const client = createPrismaClient();
let expectedIslandTotal = 0;

test.beforeAll(async () => {
  await client.$connect();
  await loadSyntheticDemoBatch(client, "demo");
  expectedIslandTotal = await client.placeName.count({
    where: {
      displayLatitude: { gte: 1.14, lte: 1.49 },
      displayLongitude: { gte: 103.53, lte: 104.51 },
    },
  });
});

test.afterAll(async () => {
  await clearSyntheticDemoBatch(client, "demo");
  await client.$disconnect();
});

const enterMap = async (page: import("@playwright/test").Page) => {
  const started = Date.now();
  await page.goto("/");
  const enter = page.getByRole("button", { name: "Enter the map" });
  if (await enter.isVisible()) await enter.click();
  await expect(page.locator(".names-in-view summary")).toContainText("names in view");
  return Date.now() - started;
};

const ensureBroadPartialView = async (page: import("@playwright/test").Page) => {
  const summary = page.locator(".names-in-view summary");
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const text = (await summary.textContent()) ?? "";
    const match = text.match(/(\d+) of (\d+) names in view/);
    if (match) return { returned: Number(match[1]), total: Number(match[2]) };
    await page.locator(".maplibregl-ctrl-zoom-out").click();
    await page.waitForTimeout(250);
  }
  await expect(summary).toContainText(" of ");
  throw new Error("Expected a partial broad viewport summary.");
};

test("500-name demo batch remains usable across map, rail, reading, Explore, and detail", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await page.setViewportSize({ width: 1280, height: 720 });
  const desktopReadyMs = await enterMap(page);
  const desktopCounts = await ensureBroadPartialView(page);
  const loadedCount = desktopCounts.returned;
  expect(desktopCounts.total).toBeGreaterThan(loadedCount);
  expect(loadedCount).toBeGreaterThanOrEqual(200);
  await page.locator(".names-in-view summary").click();
  const batchList = page.locator(".names-batch-list");
  const batchRows = batchList.locator(":scope > button");
  const batchStatus = page.locator(".names-batch-status");
  const previousBatch = page.getByRole("button", { name: "Previous batch" });
  const nextBatch = page.getByRole("button", { name: "Next batch" });
  await expect(batchList).toHaveCSS("overflow-y", "auto");
  await expect(batchStatus).toContainText(`20 of ${loadedCount} shown`);
  await expect(batchRows).toHaveCount(20);
  await expect(previousBatch).toBeDisabled();
  await expect(nextBatch).toBeEnabled();
  const firstBatchNames = await batchRows.allTextContents();
  const firstBatchIds = await batchRows.evaluateAll((rows) =>
    rows.map((row) => row.getAttribute("data-name-id") ?? ""));
  const projectedNames = await page.locator(".projected-name-layer button span:not(.projected-point)").allTextContents();
  expect(projectedNames.length).toBeGreaterThan(0);
  expect(projectedNames.every((name) => firstBatchNames.includes(name))).toBe(true);

  await nextBatch.click();
  await expect(batchStatus).toContainText("Batch 2 of");
  const secondBatchNames = await batchRows.allTextContents();
  expect(secondBatchNames).not.toEqual(firstBatchNames);
  await previousBatch.click();
  await expect(batchRows).toHaveText(firstBatchNames);

  await nextBatch.click();
  const secondBatchStatus = (await batchStatus.textContent())?.trim();
  const firstName = (await batchRows.first().textContent())?.trim() ?? "";
  expect(firstName).not.toBe("");
  await batchRows.first().click();
  await expect(page.locator(".name-reading")).toContainText(firstName);
  await expect(page.locator(".name-reading a")).toHaveAttribute("href", /^\/place\/[0-9a-f-]+$/);
  const detailHref = await page.locator(".name-reading a").getAttribute("href");
  await page.locator(".names-in-view summary").click();
  await expect(batchStatus).toHaveText(secondBatchStatus!);

  const traversedIds: string[] = [...firstBatchIds];
  while (true) {
    traversedIds.push(...(await batchRows.evaluateAll((rows) =>
      rows.map((row) => row.getAttribute("data-name-id") ?? ""))));
    if (await nextBatch.isDisabled()) break;
    await nextBatch.click();
  }
  expect(traversedIds).toHaveLength(loadedCount);
  expect(new Set(traversedIds).size).toBe(loadedCount);
  await expect(nextBatch).toBeDisabled();
  expect(await batchRows.count()).toBeGreaterThan(0);

  await page.goto(detailHref!);
  await expect(page.getByRole("heading", { level: 1, name: firstName })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Other names around here" })).toBeVisible();

  const exploreStarted = Date.now();
  await page.goto("/explore?mode=newest");
  await expect(page.locator(".explore-list a")).toHaveCount(40);
  const exploreReadyMs = Date.now() - exploreStarted;

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileReadyMs = await enterMap(page);
  const mobileCounts = await ensureBroadPartialView(page);
  const mobileCount = mobileCounts.returned;
  expect(mobileCounts.total).toBeGreaterThan(mobileCount);
  await page.locator(".names-in-view summary").click();
  await expect(page.locator(".names-batch-list > button")).toHaveCount(20);
  await expect(page.getByRole("button", { name: "Previous batch" })).toBeDisabled();
  await page.getByRole("button", { name: "Next batch" }).click();
  await expect(page.locator(".names-batch-status")).toContainText("Batch 2 of");
  for (const controlName of ["Previous batch", "Next batch"]) {
    const box = await page.getByRole("button", { name: controlName }).boundingBox();
    expect(box).toBeTruthy();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  const railBox = await page.locator(".names-in-view").boundingBox();
  const navigationBox = await page.locator(".names-batch-navigation").boundingBox();
  const attributionBox = await page.locator(".maplibregl-ctrl-bottom-right").boundingBox();
  expect(railBox).toBeTruthy();
  expect(navigationBox).toBeTruthy();
  expect(railBox!.x).toBeGreaterThanOrEqual(0);
  expect(railBox!.x + railBox!.width).toBeLessThanOrEqual(390);
  if (attributionBox && attributionBox.height >= 1) {
    expect(railBox!.y + railBox!.height).toBeLessThanOrEqual(attributionBox.y);
    expect(navigationBox!.y + navigationBox!.height).toBeLessThanOrEqual(attributionBox.y);
  }
  await page.locator(".maplibregl-ctrl-zoom-out").click();
  await expect(page.locator(".names-batch-status")).toContainText("Batch 1 of");

  await page.setViewportSize({ width: 390, height: 503 });
  await enterMap(page);
  await page.locator(".names-in-view summary").click();
  const shortMobileList = page.locator(".names-batch-list");
  const shortMobileNavigation = page.locator(".names-batch-navigation");
  const shortMobileAttribution = page.locator(".maplibregl-ctrl-bottom-right");
  const navigationPosition = async () => {
    const navigation = await shortMobileNavigation.boundingBox();
    const attribution = await shortMobileAttribution.boundingBox();
    expect(navigation).toBeTruthy();
    expect(navigation!.y).toBeGreaterThanOrEqual(0);
    expect(navigation!.y + navigation!.height).toBeLessThanOrEqual(503);
    if (attribution && attribution.height >= 1) {
      expect(navigation!.y + navigation!.height).toBeLessThanOrEqual(attribution.y);
    }
    return navigation!;
  };
  const initialShortMobileNavigation = await navigationPosition();
  const shortMobileListMetrics = await shortMobileList.evaluate((element) => ({
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight,
  }));
  expect(shortMobileListMetrics.scrollHeight).toBeGreaterThan(shortMobileListMetrics.clientHeight);
  await shortMobileList.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  expect((await navigationPosition()).y).toBeCloseTo(initialShortMobileNavigation.y, 0);
  await page.getByRole("button", { name: "Next batch" }).click();
  await expect(page.locator(".names-batch-status")).toContainText("Batch 2 of");
  expect((await navigationPosition()).y).toBeCloseTo(initialShortMobileNavigation.y, 0);
  await page.locator(".names-batch-list > button").first().click();
  await page.locator(".names-in-view summary").click();
  await expect(page.locator(".name-reading")).toHaveCount(0);
  expect((await navigationPosition()).y).toBeCloseTo(initialShortMobileNavigation.y, 0);

  await page.setViewportSize({ width: 1024, height: 560 });
  await enterMap(page);
  await page.locator(".names-in-view summary").click();
  await expect(page.getByRole("button", { name: "Next batch" })).toBeVisible();
  const shortNavigationBox = await page.locator(".names-batch-navigation").boundingBox();
  const shortAttributionBox = await page.locator(".maplibregl-ctrl-bottom-right").boundingBox();
  expect(shortNavigationBox).toBeTruthy();
  expect(shortNavigationBox!.y + shortNavigationBox!.height).toBeLessThanOrEqual(560);
  if (shortAttributionBox && shortAttributionBox.height >= 1) {
    expect(shortNavigationBox!.y + shortNavigationBox!.height)
      .toBeLessThanOrEqual(shortAttributionBox.y);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const islandBounds =
    "minLatitude=1.14&maxLatitude=1.49&minLongitude=103.53&maxLongitude=104.51";
  const broad = await page.evaluate(async (query) =>
    fetch(`/api/place-names?${query}`).then((response) => response.json()), islandBounds);
  const broadIds = new Set((broad.items as Array<{ id: string }>).map(({ id }) => id));
  const omitted = generateSyntheticDemoRecords().find(({ id }) => !broadIds.has(id));
  expect(broad).toMatchObject({ total: expectedIslandTotal, partial: true });
  expect(broad.returned).toBeGreaterThanOrEqual(200);
  expect(omitted).toBeTruthy();
  const narrow = await page.evaluate(async (record) => {
    const query = new URLSearchParams({
      minLatitude: String(record.displayLatitude - 0.0000001),
      maxLatitude: String(record.displayLatitude + 0.0000001),
      minLongitude: String(record.displayLongitude - 0.0000001),
      maxLongitude: String(record.displayLongitude + 0.0000001),
    });
    return fetch(`/api/place-names?${query}`).then((response) => response.json());
  }, omitted!);
  expect(narrow.items.map((item: { id: string }) => item.id)).toContain(omitted!.id);
  expect(narrow.partial).toBe(false);
  expect(consoleErrors).toEqual([]);

  console.log(JSON.stringify({
    batchRecords: SYNTHETIC_DEMO_IDS.length,
    viewportVisible: loadedCount,
    viewportTotal: desktopCounts.total,
    railRowsPerBatch: 20,
    exploreRows: 40,
    mobileViewportVisible: mobileCount,
    mobileViewportTotal: mobileCounts.total,
    desktopReadyMs,
    exploreReadyMs,
    mobileReadyMs,
  }));
});
