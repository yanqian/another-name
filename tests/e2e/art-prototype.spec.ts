import { expect, test } from "@playwright/test";

import { createPrismaClient } from "../../src/infrastructure/database/prisma";
import { haversineDistanceMetres } from "../../src/domain/locations/distance";

const TEST_PREFIX = "F009 browser";
const SINGAPORE = { latitude: 1.29027, longitude: 103.851959 };
const client = createPrismaClient();

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test.beforeAll(async () => {
  await client.$connect();
  await client.placeName.deleteMany({ where: { name: { startsWith: TEST_PREFIX } } });
});

test.afterAll(async () => {
  await client.placeName.deleteMany({ where: { name: { startsWith: TEST_PREFIX } } });
  await client.$disconnect();
});

async function expectNamesSummaryTopAlignedWithStatement(page: import("@playwright/test").Page) {
  const [statementBox, summaryBox] = await Promise.all([
    page.locator(".artwork-statement").boundingBox(),
    page.locator(".names-in-view summary").boundingBox(),
  ]);
  expect(statementBox).toBeTruthy();
  expect(summaryBox).toBeTruthy();
  expect(Math.abs(statementBox!.y - summaryBox!.y)).toBeLessThanOrEqual(1);
}

async function enterMap(page: import("@playwright/test").Page) {
  await page.goto("/");
  const enter = page.getByRole("button", { name: "Enter the map" });
  if (await enter.isVisible()) {
    await expectNamesSummaryTopAlignedWithStatement(page);
    await enter.click();
  }
  await expect(page.locator(".names-in-view summary")).toContainText("names in view");
}

async function contrastRatio(page: import("@playwright/test").Page, selector: string) {
  return page.locator(selector).first().evaluate((element) => {
    const rgba = (value: string) => {
      const parts = value.match(/[\d.]+/g)?.map(Number) ?? [];
      return { red: parts[0] ?? 0, green: parts[1] ?? 0, blue: parts[2] ?? 0, alpha: parts[3] ?? 1 };
    };
    const composite = (top: ReturnType<typeof rgba>, bottom: ReturnType<typeof rgba>) => ({
      red: top.red * top.alpha + bottom.red * (1 - top.alpha),
      green: top.green * top.alpha + bottom.green * (1 - top.alpha),
      blue: top.blue * top.alpha + bottom.blue * (1 - top.alpha),
      alpha: 1,
    });
    const backgrounds: ReturnType<typeof rgba>[] = [];
    for (let current: Element | null = element; current; current = current.parentElement) {
      backgrounds.unshift(rgba(getComputedStyle(current).backgroundColor));
    }
    const background = backgrounds.reduce(
      (result, layer) => composite(layer, result),
      { red: 255, green: 255, blue: 255, alpha: 1 },
    );
    const foreground = rgba(getComputedStyle(element).color);
    const luminance = (color: ReturnType<typeof rgba>) => {
      const channel = (value: number) => {
        const normalized = value / 255;
        return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(color.red) + 0.7152 * channel(color.green) + 0.0722 * channel(color.blue);
    };
    const brighter = Math.max(luminance(foreground), luminance(background));
    const darker = Math.min(luminance(foreground), luminance(background));
    return (brighter + 0.05) / (darker + 0.05);
  });
}

async function backgroundAlpha(page: import("@playwright/test").Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const parts = getComputedStyle(element).backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [];
    return parts[3] ?? 1;
  });
}

async function expectExpandedNamesClearOfMapControls(page: import("@playwright/test").Page) {
  const details = page.locator(".names-in-view");
  if ((await details.getAttribute("open")) !== null) {
    await details.locator("summary").click();
    await expect(details).not.toHaveAttribute("open", "");
  }
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
  const collapsedBox = await details.boundingBox();
  const collapsedSummaryBox = await details.locator("summary").boundingBox();
  const collapsedZoomBox = await page.locator(".maplibregl-ctrl-top-right").boundingBox();
  const collapsedAttributionBox = await page.locator(".maplibregl-ctrl-bottom-right").boundingBox();
  expect(collapsedBox).toBeTruthy();
  expect(collapsedSummaryBox).toBeTruthy();
  if (collapsedZoomBox) {
    expect(collapsedZoomBox.y + collapsedZoomBox.height).toBeLessThanOrEqual(collapsedBox!.y);
  }
  if (collapsedAttributionBox && collapsedAttributionBox.height >= 1) {
    expect(collapsedBox!.y + collapsedBox!.height).toBeLessThanOrEqual(collapsedAttributionBox.y);
  }
  await details.locator("summary").click();
  await expect(details).toHaveAttribute("open", "");
  await expect.poll(async () => {
    const [namesBox, summaryBox, zoomBox, headerBox, attributionBox] = await Promise.all([
      details.boundingBox(),
      details.locator("summary").boundingBox(),
      page.locator(".maplibregl-ctrl-top-right").boundingBox(),
      page.locator(".artwork-header nav").boundingBox(),
      page.locator(".maplibregl-ctrl-bottom-right").boundingBox(),
    ]);
    if (!namesBox || !summaryBox || !zoomBox || !headerBox || !collapsedSummaryBox) return false;
    const clearsHeader = zoomBox.y >= headerBox.y + headerBox.height;
    const clearsNames = zoomBox.y + zoomBox.height <= namesBox.y;
    const clearsAttribution = !attributionBox || attributionBox.height < 1
      || namesBox.y + namesBox.height <= attributionBox.y;
    const keepsSummaryStationary = Math.abs(summaryBox.x - collapsedSummaryBox.x) <= 1
      && Math.abs(summaryBox.y - collapsedSummaryBox.y) <= 1
      && Math.abs(summaryBox.width - collapsedSummaryBox.width) <= 1;
    return clearsHeader && clearsNames && clearsAttribution && keepsSummaryStationary;
  }).toBe(true);
  await details.locator("summary").click();
  await expect(details).not.toHaveAttribute("open", "");
}

test("seeded map, text fallback, Random exploration, and mobile viewport remain calm", async ({ page }) => {
  await client.placeName.createMany({
    data: [
      {
        name: `${TEST_PREFIX} Tenth name`,
        displayLatitude: 1.292,
        displayLongitude: 103.848,
        locationPrecision: "Exact",
      },
      {
        name: `${TEST_PREFIX} A deliberately long community name that wraps inside the rail`,
        displayLatitude: 1.294,
        displayLongitude: 103.852,
        locationPrecision: "Approximate",
      },
    ],
  });
  await page.setViewportSize({ width: 1280, height: 560 });
  const mapTilerRequests: string[] = [];
  await page.route("https://api.maptiler.com/**", async (route) => {
    mapTilerRequests.push(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="20"><text y="15">MapTiler</text></svg>',
    });
  });
  await enterMap(page);
  const loadedCount = Number((await page.locator(".names-in-view summary").textContent())?.match(/\d+/)?.[0]);
  expect(loadedCount).toBeGreaterThanOrEqual(10);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator(".projected-name-layer button:visible").first()).toBeVisible();
  const browseVeilAlpha = await backgroundAlpha(page, ".basemap-veil");
  expect(browseVeilAlpha).toBeGreaterThan(0.45);
  await page.setViewportSize({ width: 1280, height: 560 });
  await expectExpandedNamesClearOfMapControls(page);
  const railDetails = page.locator(".names-in-view");
  const stationarySummaryBox = await railDetails.locator("summary").boundingBox();
  await railDetails.locator("summary").click();
  const listScroller = railDetails.locator(".names-batch-list");
  await expect(listScroller).toHaveCSS("overflow-y", "auto");
  const longNameButton = railDetails.getByRole("button", { name: /deliberately long community name/ });
  const longNameWrap = await longNameButton.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
    height: element.getBoundingClientRect().height,
    lineHeight: Number.parseFloat(getComputedStyle(element).lineHeight),
  }));
  expect(longNameWrap.scrollWidth).toBeLessThanOrEqual(longNameWrap.clientWidth + 1);
  expect(longNameWrap.height).toBeGreaterThan(longNameWrap.lineHeight);
  await railDetails.locator(".names-batch-list > button").first().click();
  await expect(railDetails).not.toHaveAttribute("open", "");
  await expect(page.locator(".name-reading")).toBeVisible();
  await expect(railDetails.locator(".names-batch-list")).not.toBeVisible();
  const [selectedSummaryBox, readingBox, readingAttributionBox] = await Promise.all([
    railDetails.locator("summary").boundingBox(),
    page.locator(".name-reading").boundingBox(),
    page.locator(".maplibregl-ctrl-bottom-right").boundingBox(),
  ]);
  expect(selectedSummaryBox).toBeTruthy();
  expect(readingBox).toBeTruthy();
  expect(Math.abs(selectedSummaryBox!.x - stationarySummaryBox!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(selectedSummaryBox!.y - stationarySummaryBox!.y)).toBeLessThanOrEqual(1);
  if (readingAttributionBox && readingAttributionBox.height >= 1) {
    expect(readingBox!.y + readingBox!.height).toBeLessThanOrEqual(readingAttributionBox.y);
  }
  await railDetails.locator("summary").click();
  await expect(railDetails).toHaveAttribute("open", "");
  await expect(page.locator(".name-reading")).toHaveCount(0);
  await railDetails.locator("summary").click();
  const basemapTrigger = page.getByRole("button", { name: "Map background: Map" });
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await basemapTrigger.click();
  const mapOption = page.getByRole("menuitemradio", { name: "Map" });
  const satelliteOption = page.getByRole("menuitemradio", { name: "Satellite" });
  await expect(mapOption).toHaveAttribute("aria-checked", "true");
  const mapOptionBox = await mapOption.boundingBox();
  const satelliteOptionBox = await satelliteOption.boundingBox();
  expect(mapOptionBox).toBeTruthy();
  expect(satelliteOptionBox).toBeTruthy();
  expect(satelliteOptionBox!.y).toBeGreaterThanOrEqual(mapOptionBox!.y + mapOptionBox!.height);
  await satelliteOption.click();
  await expect(page.getByRole("button", { name: "Map background: Satellite" })).toBeVisible();
  await expect(page.getByRole("link", { name: "MapTiler satellite imagery" })).toBeVisible();
  await expect(page.locator(".projected-name-layer button:visible").first()).toBeVisible();
  const broadSatelliteAlpha = await backgroundAlpha(page, ".basemap-veil");
  expect(broadSatelliteAlpha).toBeGreaterThan(0.45);
  const zoomIn = page.getByRole("button", { name: "Zoom in" });
  for (let step = 0; step < 4; step += 1) await zoomIn.click();
  await expect.poll(async () => Number(await page.locator(".basemap-veil").getAttribute("data-zoom")))
    .toBeGreaterThanOrEqual(15.9);
  await expect.poll(() => backgroundAlpha(page, ".basemap-veil")).toBeLessThan(0.12);
  const detailedSatelliteAlpha = await backgroundAlpha(page, ".basemap-veil");
  await page.getByRole("button", { name: "Give a place another name" }).click();
  await expect.poll(() => backgroundAlpha(page, ".basemap-veil")).toBeLessThan(0.05);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect.poll(() => backgroundAlpha(page, ".basemap-veil")).toBeCloseTo(detailedSatelliteAlpha, 2);
  const zoomOut = page.getByRole("button", { name: "Zoom out" });
  for (let step = 0; step < 4; step += 1) await zoomOut.click();
  await expect.poll(() => backgroundAlpha(page, ".basemap-veil")).toBeGreaterThan(0.45);
  await expectExpandedNamesClearOfMapControls(page);
  expect(mapTilerRequests.some((url) => url.includes("/tiles/") || url.includes("/maps/"))).toBe(false);
  await page.getByRole("button", { name: "Map background: Satellite" }).click();
  await page.getByRole("menuitemradio", { name: "Map" }).click();
  await expect(page.getByRole("button", { name: "Map background: Map" })).toBeVisible();
  await expect(page.getByRole("link", { name: "MapTiler satellite imagery" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Explore as text" })).toBeVisible();
  await page.getByRole("link", { name: "Explore as text" }).click();
  await expect(page.getByRole("heading", { name: "Names people hold for places" })).toBeVisible();
  await page.getByRole("button", { name: "Random" }).click();
  const randomLink = page.locator(".explore-list a").first();
  await expect(randomLink).toBeVisible();
  await expect(randomLink).toHaveAttribute("href", /^\/place\/[0-9a-f-]+$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  if (await page.getByRole("button", { name: "Enter the map" }).isVisible()) {
    await expectNamesSummaryTopAlignedWithStatement(page);
    await page.getByRole("button", { name: "Enter the map" }).click();
  }
  await page.getByRole("button", { name: "Map background: Map" }).click();
  const mobileMenuBox = await page.getByRole("menu", { name: "Map background options" }).boundingBox();
  expect(mobileMenuBox).toBeTruthy();
  expect(mobileMenuBox!.x).toBeGreaterThanOrEqual(0);
  expect(mobileMenuBox!.x + mobileMenuBox!.width).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu", { name: "Map background options" })).toHaveCount(0);
  await expectExpandedNamesClearOfMapControls(page);
  await expect(page.getByRole("button", { name: "Give a place another name" })).toBeVisible();
  await page.getByRole("button", { name: "Give a place another name" }).click();
  await expect(page.getByRole("region", { name: "Choose the place" })).toBeVisible();
  await expect(page.locator(".map-artwork")).toHaveAttribute("data-placement-step", "selecting");
  await expect.poll(() => backgroundAlpha(page, ".basemap-veil")).toBeLessThan(browseVeilAlpha);
  await expect(page.locator(".placement-crosshair")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Locate me" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Use this place" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveCount(0);
  const crosshairBox = await page.locator(".placement-crosshair").boundingBox();
  const selectionBox = await page.getByRole("region", { name: "Choose the place" }).boundingBox();
  expect(crosshairBox).toBeTruthy();
  expect(selectionBox).toBeTruthy();
  expect(selectionBox!.y).toBeGreaterThan(crosshairBox!.y + crosshairBox!.height);
  expect(selectionBox!.y + selectionBox!.height).toBeLessThanOrEqual(844 - 48);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("region", { name: "Choose the place" })).toHaveCount(0);
  await expect.poll(() => backgroundAlpha(page, ".basemap-veil")).toBe(browseVeilAlpha);
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Give a place another name" }).click();
  await page.getByRole("button", { name: "Use this place" }).click();
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toBeVisible();
  await expect(page.locator(".placement-crosshair")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("explicit device location centres the crosshair and still requires a draggable confirmation", async ({ page, context }) => {
  const deviceLocation = { latitude: 1.3521, longitude: 103.8198, accuracy: 25 };
  await context.grantPermissions(["geolocation"], { origin: "http://127.0.0.1:3200" });
  await context.setGeolocation(deviceLocation);

  let submitted: Record<string, unknown> | undefined;
  await page.route("**/api/place-names", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    submitted = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        id: "88888888-8888-4888-8888-888888888888",
        detailUrl: "/place/88888888-8888-4888-8888-888888888888",
      }),
    });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await enterMap(page);
  await page.getByRole("button", { name: "Give a place another name" }).click();
  expect(submitted).toBeUndefined();

  await page.getByRole("button", { name: "Locate me" }).click();
  await expect(page.getByRole("status")).toContainText("about ±25 m");
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveCount(0);
  expect(submitted).toBeUndefined();

  const mapBox = await page.locator(".map-canvas").boundingBox();
  expect(mapBox).toBeTruthy();
  const startX = mapBox!.x + mapBox!.width / 2;
  const startY = mapBox!.y + mapBox!.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 45, startY, { steps: 5 });
  await page.mouse.up();

  await page.getByRole("button", { name: "Use this place" }).click();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill(`${TEST_PREFIX} Located`);
  await page.getByRole("radio", { name: /^Exact/ }).check();
  await page.getByRole("button", { name: "Preview" }).click();
  await page.getByRole("button", { name: "Place this name" }).click();

  expect(submitted?.locationPrecision).toBe("Exact");
  expect(submitted).not.toHaveProperty("deviceLocation");
  expect(submitted).not.toHaveProperty("accuracy");
  expect(submitted?.displayLatitude).toBeCloseTo(deviceLocation.latitude, 3);
  expect(submitted?.displayLongitude).not.toBe(deviceLocation.longitude);
});

test("Exact creation refreshes a stable detail page, shares locally, and keeps nearby names equal", async ({ page }) => {
  await enterMap(page);
  await page.getByRole("button", { name: "Give a place another name" }).click();
  await page.getByRole("button", { name: "Use this place" }).click();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill(`${TEST_PREFIX} Exact 长椅`);
  await page.getByRole("textbox", { name: /Story/ }).fill("ここで待った。 A public memory.");
  await page.getByRole("radio", { name: /^Exact/ }).check();
  await page.getByRole("button", { name: "Preview" }).click();
  await page.getByRole("button", { name: "Place this name" }).click();

  const detailLink = page.locator(".name-reading a", { hasText: `${TEST_PREFIX} Exact 长椅` });
  await expect(detailLink).toHaveAttribute("href", /^\/place\/[0-9a-f-]+$/);
  await detailLink.click();
  await expect(page.getByRole("heading", { level: 1, name: `${TEST_PREFIX} Exact 长椅` })).toBeVisible();
  await page.reload();
  await expect(page.getByText("ここで待った。 A public memory.")).toBeVisible();

  await page.evaluate(() => Object.defineProperty(navigator, "share", { configurable: true, value: undefined }));
  await page.getByRole("button", { name: "Share this name" }).click();
  await expect(page.getByText("Link copied.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Other names around here" })).toBeVisible();
  const nearbyLinks = page.locator(".nearby-names li a");
  expect(await nearbyLinks.count()).toBeLessThanOrEqual(8);
  await expect(page.locator(".nearby-names")).not.toContainText(/popular|winner|duplicate|canonical/i);
});

test("Approximate creation sends only one shifted public point", async ({ page }) => {
  let submitted: Record<string, unknown> | undefined;
  await page.route("**/api/place-names", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    submitted = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        id: "99999999-9999-4999-8999-999999999999",
        detailUrl: "/place/99999999-9999-4999-8999-999999999999",
      }),
    });
  });

  await enterMap(page);
  await page.getByRole("button", { name: "Give a place another name" }).click();
  await page.getByRole("button", { name: "Use this place" }).click();
  await expect(page.getByRole("radio", { name: /^Approximate/ })).toBeChecked();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill(`${TEST_PREFIX} Approximate`);
  await page.getByRole("button", { name: "Preview" }).click();
  await page.getByRole("button", { name: "Place this name" }).click();
  await expect(page.locator(".name-reading")).toContainText(`${TEST_PREFIX} Approximate`);

  expect(submitted).toBeTruthy();
  expect(submitted).not.toHaveProperty("selectedPoint");
  expect(submitted).not.toHaveProperty("selectedLatitude");
  expect(submitted).not.toHaveProperty("selectedLongitude");
  expect(submitted?.locationPrecision).toBe("Approximate");
  const distance = haversineDistanceMetres(SINGAPORE, {
    latitude: submitted?.displayLatitude as number,
    longitude: submitted?.displayLongitude as number,
  });
  expect(distance).toBeGreaterThanOrEqual(80);
  expect(distance).toBeLessThanOrEqual(150.000001);
});

test("validation, not-found, server-error retry, focus, and loading states are reachable", async ({ page }) => {
  await enterMap(page);
  await page.getByRole("button", { name: "Give a place another name" }).click();
  await page.getByRole("button", { name: "Use this place" }).click();
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.locator(".placement-error")).toHaveAttribute("role", "alert");

  await page.goto("/place/not-a-valid-id");
  await expect(page.getByRole("heading", { name: "This name is not here." })).toBeVisible();

  let calls = 0;
  await page.route("**/api/place-names/explore?**", async (route) => {
    calls += 1;
    if (calls === 1) return route.fulfill({ status: 500, body: "{}" });
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) });
  });
  await page.goto("/explore?mode=newest");
  await expect(page.getByText("Listening for names…").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("No names are held in this view yet.").first()).toBeVisible();

  let reachedInteractiveControl = false;
  for (let index = 0; index < 5; index += 1) {
    await page.keyboard.press("Tab");
    reachedInteractiveControl = await page.evaluate(() =>
      Boolean(document.activeElement?.matches("a,button,input,textarea,summary")),
    );
    if (reachedInteractiveControl) break;
  }
  expect(reachedInteractiveControl).toBe(true);
});

test("essential prototype text meets normal-text contrast", async ({ page }) => {
  await enterMap(page);
  expect(await contrastRatio(page, ".artwork-title")).toBeGreaterThanOrEqual(4.5);
  expect(await contrastRatio(page, ".projected-name-layer button")).toBeGreaterThanOrEqual(4.5);

  await page.goto("/explore?mode=newest");
  await expect(page.locator(".explore-intro")).toBeVisible();
  expect(await contrastRatio(page, ".explore-intro p")).toBeGreaterThanOrEqual(4.5);

  await page.goto("/place/0d4be994-9481-4a36-bbc7-8e6d68be5011");
  await expect(page.locator(".place-detail-kicker")).toBeVisible();
  expect(await contrastRatio(page, ".place-detail-kicker")).toBeGreaterThanOrEqual(4.5);
  expect(await contrastRatio(page, ".place-metadata")).toBeGreaterThanOrEqual(4.5);
});
