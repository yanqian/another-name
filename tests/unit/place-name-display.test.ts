import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { PublicPlaceNameLabel } from "@/application/place-names/public-contracts";
import {
  declutterProjectedGroups,
  groupPlaceNameLabels,
  TEST_MAP_STYLE,
  toPlaceNameGeoJson,
} from "@/components/map/place-name-display";
import {
  ONEMAP_ATTRIBUTION,
  ONEMAP_GREY_STYLE,
  ONEMAP_GREY_TILE_URL,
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
    expect(source).toContain("resolveMapStyle(process.env.NEXT_PUBLIC_MAP_STYLE_URL)");
    expect(source).not.toContain("new maplibregl.Marker");
  });

  it("selects projected labels at initialization without replacing a live style", () => {
    expect(source).toContain(
      "usesProjectedNameLabels(\n    process.env.NEXT_PUBLIC_MAP_STYLE_URL,\n  )",
    );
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
});
