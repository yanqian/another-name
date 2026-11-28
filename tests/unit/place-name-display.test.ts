import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { PublicPlaceNameLabel } from "@/application/place-names/public-contracts";
import {
  batchPlaceNameLabels,
  declutterProjectedGroups,
  groupPlaceNameLabels,
  resolveViewportBatchIndex,
  TEST_MAP_STYLE,
  toPlaceNameGeoJson,
  viewportDatasetSignature,
} from "@/components/map/place-name-display";
import {
  canUseMapTilerSatellite,
  createMapTilerSatelliteStyle,
  MAPTILER_ATTRIBUTION,
  MAPTILER_SATELLITE_SOURCE_ID,
  ONEMAP_ATTRIBUTION,
  ONEMAP_GREY_STYLE,
  ONEMAP_GREY_TILE_URL,
  resolveBasemapStyle,
  resolveMapStyle,
  usesProjectedNameLabels,
} from "@/components/map/map-style";

const label = (
  id: string,
  name: string,
  latitude = 1.29,
  longitude = 103.85,
): PublicPlaceNameLabel => ({
  id,
  name,
  displayLatitude: latitude,
  displayLongitude: longitude,
  locationPrecision: "Exact",
  detailUrl: `/place/${id}`,
});

describe("place-name map display data", () => {
  it("uses the official attributed OneMap Grey raster contract by default", () => {
    const source = ONEMAP_GREY_STYLE.sources["onemap-grey"];

    expect(source).toMatchObject({
      type: "raster",
      tiles: [ONEMAP_GREY_TILE_URL],
      minzoom: 11,
      maxzoom: 19,
      bounds: [103.596, 1.1443, 104.4309, 1.4835],
      attribution: ONEMAP_ATTRIBUTION,
    });
    expect(ONEMAP_ATTRIBUTION).toContain("om_logo.png");
    expect(ONEMAP_ATTRIBUTION).toContain("https://www.onemap.gov.sg/");
    expect(ONEMAP_ATTRIBUTION).toContain("https://www.sla.gov.sg/");
    expect(resolveMapStyle()).toBe(ONEMAP_GREY_STYLE);
    expect(resolveMapStyle("onemap-grey")).toBe(ONEMAP_GREY_STYLE);
    expect(resolveMapStyle("test")).toBe(TEST_MAP_STYLE);
    expect(resolveMapStyle("https://tiles.example/style.json")).toBe(
      "https://tiles.example/style.json",
    );
    expect(usesProjectedNameLabels()).toBe(true);
    expect(usesProjectedNameLabels("onemap-grey")).toBe(true);
    expect(usesProjectedNameLabels("test")).toBe(true);
    expect(usesProjectedNameLabels("https://tiles.example/style.json")).toBe(false);
  });

  it("builds a subdued attributed MapTiler satellite style only with explicit configuration", () => {
    const satellite = createMapTilerSatelliteStyle("public key");
    const source = satellite.sources[MAPTILER_SATELLITE_SOURCE_ID];
    const layer = satellite.layers[0];

    expect(source).toMatchObject({
      type: "raster",
      url: "https://api.maptiler.com/tiles/satellite-v2/tiles.json?key=public%20key",
      bounds: [103.535, 1.144, 104.502, 1.494],
      attribution: MAPTILER_ATTRIBUTION,
    });
    expect(layer).toMatchObject({
      type: "raster",
      source: MAPTILER_SATELLITE_SOURCE_ID,
      paint: {
        "raster-saturation": -0.32,
        "raster-brightness-max": 0.88,
        "raster-opacity": 0.92,
      },
    });
    expect(canUseMapTilerSatellite("onemap-grey", "key")).toBe(true);
    expect(canUseMapTilerSatellite("onemap-grey", "")).toBe(false);
    expect(canUseMapTilerSatellite("https://tiles.example/style.json", "key")).toBe(false);
    expect(resolveBasemapStyle("satellite", "onemap-grey", "key")).toEqual(
      createMapTilerSatelliteStyle("key"),
    );
    expect(resolveBasemapStyle("satellite", "onemap-grey")).toBe(ONEMAP_GREY_STYLE);
    expect(resolveBasemapStyle("satellite", "test", "test")).toBe(TEST_MAP_STYLE);
  });

  it("keeps co-located names equal in one complete label", () => {
    const groups = groupPlaceNameLabels([
      label("b", "Second name"),
      label("a", "First name"),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].names.map(({ id }) => id)).toEqual(["a", "b"]);
    expect(groups[0].label).toBe("First name\nSecond name");
  });

  it("uses stable spatial ordering independent of input order", () => {
    const labels = [
      label("a", "One", 1.28, 103.84),
      label("b", "Two", 1.3, 103.86),
      label("c", "Three", 1.31, 103.82),
    ];

    expect(groupPlaceNameLabels(labels.toReversed())).toEqual(
      groupPlaceNameLabels(labels),
    );
  });

  it.each([0, 1, 19, 20, 21, 40, 200])(
    "partitions %i returned names exactly once into nominal 20-name batches",
    (count) => {
      const labels = Array.from({ length: count }, (_, index) =>
        label(`id-${String(index).padStart(3, "0")}`, `Name ${index}`, 1.2 + index / 10_000, 103.8),
      );
      const batches = batchPlaceNameLabels(labels);
      const ids = batches.flatMap((batch) =>
        batch.flatMap((group) => group.names.map(({ id }) => id)),
      );

      expect(ids).toEqual(labels.map(({ id }) => id));
      expect(new Set(ids).size).toBe(count);
      expect(batches.slice(0, -1).every((batch) =>
        batch.flatMap((group) => group.names).length === 20)).toBe(true);
    },
  );

  it("keeps separated co-located names atomic with bounded overshoot", () => {
    const labels = Array.from({ length: 25 }, (_, index) =>
      label(`unique-${index}`, `Unique ${index}`, 1.2 + index / 1_000, 103.8),
    );
    labels.splice(19, 0,
      label("held-b", "Held B", 1.35555554, 103.85555554),
      label("held-a", "Held A", 1.35555554, 103.85555554),
    );
    const batches = batchPlaceNameLabels(labels);
    const firstIds = batches[0].flatMap((group) => group.names.map(({ id }) => id));
    const allIds = batches.flatMap((batch) =>
      batch.flatMap((group) => group.names.map(({ id }) => id)),
    );

    expect(firstIds).toHaveLength(21);
    expect(firstIds.slice(-2)).toEqual(["held-a", "held-b"]);
    expect(new Set(allIds)).toEqual(new Set(labels.map(({ id }) => id)));

    const giant = Array.from({ length: 21 }, (_, index) =>
      label(`giant-${index}`, `Giant ${index}`, 1.4, 103.9),
    );
    const giantBatches = batchPlaceNameLabels([
      label("before", "Before", 1.1, 103.7),
      ...giant,
      label("after", "After", 1.5, 104),
    ]);
    expect(giantBatches.map((batch) => batch.flatMap((group) => group.names).length))
      .toEqual([1, 21, 1]);
  });

  it("preserves an available batch only for an identical ordered-ID refresh", () => {
    const labels = Array.from({ length: 40 }, (_, index) =>
      label(`id-${index}`, `Name ${index}`, 1.2 + index / 1_000, 103.8),
    );
    const signature = viewportDatasetSignature(labels);

    expect(resolveViewportBatchIndex({
      previousSignature: signature,
      nextSignature: signature,
      currentIndex: 1,
      batchCount: 2,
    })).toBe(1);
    expect(resolveViewportBatchIndex({
      previousSignature: signature,
      nextSignature: viewportDatasetSignature(labels.slice(1)),
      currentIndex: 1,
      batchCount: 2,
    })).toBe(0);
    expect(resolveViewportBatchIndex({
      previousSignature: signature,
      nextSignature: signature,
      currentIndex: 9,
      batchCount: 2,
    })).toBe(1);
  });

  it("defers long labels without truncating them", () => {
    const short = groupPlaceNameLabels([label("a", "Short")])[0];
    const longName = "A complete name that takes its time crossing the map";
    const long = groupPlaceNameLabels([
      label("b", longName, 1.31, 103.83),
    ])[0];

    expect(long.label).toBe(longName);
    expect(long.minZoom).toBeGreaterThanOrEqual(short.minZoom);
  });

  it("produces deterministic point GeoJSON and a network-free test style", () => {
    const groups = groupPlaceNameLabels([label("a", "One")]);
    const geoJson = toPlaceNameGeoJson(groups);

    expect(geoJson.features[0].geometry).toEqual({
      type: "Point",
      coordinates: [103.85, 1.29],
    });
    expect(TEST_MAP_STYLE.sources).toEqual({});
  });

  it("declutters fallback labels deterministically and keeps them inside the viewport", () => {
    const [first, second, edge] = groupPlaceNameLabels([
      label("a", "First", 1.28, 103.84),
      label("b", "Second", 1.3, 103.86),
      label("c", "At the edge", 1.31, 103.82),
    ]).map((group, index) => ({
      ...group,
      x: index < 2 ? 200 + index * 5 : 4,
      y: index < 2 ? 200 + index * 5 : 300,
    }));

    const visible = declutterProjectedGroups([edge, second, first], {
      width: 390,
      height: 844,
    });

    expect(visible).toHaveLength(1);
    expect([first.key, second.key]).toContain(visible[0].key);
  });
});

describe("PlaceNameMap component contract", () => {
  const source = readFileSync(
    new URL("../../src/components/map/PlaceNameMap.tsx", import.meta.url),
    "utf8",
  );
  const styles = readFileSync(
    new URL("../../src/app/globals.css", import.meta.url),
    "utf8",
  );

  it("uses direct MapLibre symbol/circle layers and visible attribution", () => {
    expect(source).toContain('type: "symbol"');
    expect(source).toContain('type: "circle"');
    expect(source).toContain("attributionControl: { compact: false }");
    expect(source).toContain('NavigationControl({ showCompass: false }), "top-right"');
    expect(source).not.toContain('NavigationControl({ showCompass: false }), "bottom-right"');
    expect(source).toContain('resolveBasemapStyle("map", configuredStyle, mapTilerApiKey)');
    expect(source).not.toContain("new maplibregl.Marker");
  });

  it("selects projected labels at initialization without replacing a live style", () => {
    expect(source).toContain("usesProjectedNameLabels(configuredStyle)");
    expect(source).not.toContain("setUseProjectedLabels");
    expect(source).not.toContain("map.isStyleLoaded()");
    expect(source).not.toContain("map.setStyle(TEST_MAP_STYLE)");
    expect(source).not.toContain("styleFallback");
  });

  it("applies each computed zoom threshold to a live symbol layer", () => {
    expect(source).toContain("minzoom: minZoom");
    expect(source).toContain('filter: ["==", ["get", "minZoom"], minZoom]');
    expect(source).toContain("for (const minZoom of LABEL_MIN_ZOOMS)");
  });

  it("includes semantic, error, retry, co-location, and reduced-motion states", () => {
    expect(source).toContain("names held here");
    expect(source).toContain("Try again");
    expect(source).toContain("aria-live");
    expect(source).toContain("names in view");
    expect(styles).toContain("prefers-reduced-motion: reduce");
  });

  it("offers an explicit satellite choice with branding and source-specific OneMap fallback", () => {
    expect(source).toContain('<BasemapMenu');
    expect(source).toContain('open={basemapMenuOpen}');
    expect(source).toContain('onOpenChange={setBasemapMenuOpen}');
    expect(source).not.toContain('<select');
    expect(source).not.toContain('aria-pressed={basemapMode === "satellite"}');
    expect(source).toContain("MAPTILER_LOGO_URL");
    expect(source).toContain('Reflect.get(event, "sourceId") !== MAPTILER_SATELLITE_SOURCE_ID');
    expect(source).toContain("OneMap is still available");
    expect(source).not.toMatch(/google.*tiles|mt[0-3]\.google/i);
    expect(styles).toContain(".basemap-menu button[aria-checked=\"true\"]");
    expect(styles).toContain(".maptiler-logo");
  });

  it("places a state-aware geographic veil between the basemap and community names", () => {
    const canvasIndex = source.indexOf('className="map-canvas"');
    const veilIndex = source.indexOf('className="basemap-veil"');
    const namesIndex = source.indexOf('className="projected-name-layer"');

    expect(canvasIndex).toBeGreaterThan(-1);
    expect(veilIndex).toBeGreaterThan(canvasIndex);
    expect(namesIndex).toBeGreaterThan(veilIndex);
    expect(source).toContain('data-placement-step={placementStage}');
    expect(source).toContain("resolveBasemapVeil");
    expect(source).toContain('map.on("zoom", () => setMapZoom(map.getZoom()))');
    expect(source).toContain('"--veil-alpha": veil.alpha');
    expect(styles).toContain(".basemap-veil");
    expect(styles).toContain("pointer-events: none");
    expect(styles).toContain("var(--veil-alpha, 0.52)");
    expect(styles).toContain("var(--veil-saturation, 0.45)");
    expect(styles).toContain("var(--veil-contrast, 0.88)");
    expect(styles).not.toContain('.map-artwork[data-placement-step="selecting"] .basemap-veil');
    expect(styles).toContain(".map-canvas .maplibregl-ctrl-bottom-right");
    expect(styles).toContain("0 0 4px rgba(246, 242, 231, 0.72)");
  });

  it("uses one top-aligned rail for mutually exclusive list and reading modes", () => {
    expect(source).toContain("const [namesOpen, setNamesOpen] = useState(false)");
    expect(source).toContain('className="names-rail"');
    expect(source).toContain("open={namesOpen}");
    expect(source).toContain("if (open) setSelected(null)");
    expect(source).toContain("setNamesOpen(false)");
    expect(source).toContain("!namesOpen && selected");
    expect(styles).not.toMatch(/\.names-in-view\s*\{[^}]*bottom:/);
    expect(styles).toContain("--reading-top: clamp(9.5rem, 28vh, 14rem)");
    expect(styles).toMatch(/\.artwork-statement\s*\{[\s\S]*?top: var\(--reading-top\)/);
    expect(styles).toMatch(/\.names-rail\s*\{[\s\S]*?top: var\(--reading-top\)/);
    expect(styles).toContain("width: min(22rem, calc(100% - 2.5rem))");
    expect(styles).toContain("bottom: var(--reading-bottom)");
    expect(styles).toContain("white-space: nowrap");
    expect(styles).toContain("overflow-wrap: anywhere");
    expect(styles).toContain("overflow: auto");
  });

  it("uses fixed semantic batch controls as the primary dense-list navigation", () => {
    expect(source).toContain("batchPlaceNameLabels(payload.items)");
    expect(source).toContain("Previous batch");
    expect(source).toContain("Next batch");
    expect(source).toContain('aria-label="Browse name batches"');
    expect(source).toContain('aria-live="polite"');
    expect(source).toContain("showBatch(activeBatchIndex - 1, true)");
    expect(source).toContain("showBatch(activeBatchIndex + 1, true)");
    expect(styles).toContain(".names-batch-navigation");
    expect(styles).toContain("grid-template-columns: 1fr 1fr");
    expect(styles).toContain("min-height: 44px");
  });

  it("places zoom beneath the responsive upper-right navigation", () => {
    expect(styles).toContain(".map-canvas .maplibregl-ctrl-top-right");
    expect(styles).toContain("top: 5rem");
    expect(styles).toContain("top: 9rem");
    expect(styles).toContain(".map-canvas .maplibregl-ctrl-top-right .maplibregl-ctrl");
  });
});
