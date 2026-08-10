import type { StyleSpecification } from "maplibre-gl";

import { TEST_MAP_STYLE } from "@/components/map/place-name-display";

export const ONEMAP_GREY_TILE_URL =
  "https://www.onemap.gov.sg/maps/tiles/Grey/{z}/{x}/{y}.png";

export const ONEMAP_ATTRIBUTION =
  '<img src="https://www.onemap.gov.sg/web-assets/images/logo/om_logo.png" style="height:20px;width:20px" alt="OneMap" />&nbsp;<a href="https://www.onemap.gov.sg/" target="_blank" rel="noopener noreferrer">OneMap</a>&nbsp;&copy;&nbsp;contributors&nbsp;|&nbsp;<a href="https://www.sla.gov.sg/" target="_blank" rel="noopener noreferrer">Singapore Land Authority</a>';

export const ONEMAP_GREY_STYLE: StyleSpecification = {
  version: 8,
  name: "OneMap Grey",
  sources: {
    "onemap-grey": {
      type: "raster",
      tiles: [ONEMAP_GREY_TILE_URL],
      tileSize: 256,
      minzoom: 11,
      maxzoom: 19,
      bounds: [103.596, 1.1443, 104.4309, 1.4835],
      attribution: ONEMAP_ATTRIBUTION,
    },
  },
  layers: [
    {
      id: "onemap-grey-basemap",
      type: "raster",
      source: "onemap-grey",
    },
  ],
};

export const MAPTILER_SATELLITE_SOURCE_ID = "maptiler-satellite";
export const MAPTILER_LOGO_URL = "https://api.maptiler.com/resources/logo.svg";
export const MAPTILER_ATTRIBUTION =
  '<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener noreferrer">MapTiler</a>';

export type BasemapMode = "map" | "satellite";

export function mapTilerSatelliteTileJsonUrl(apiKey: string) {
  return `https://api.maptiler.com/tiles/satellite-v2/tiles.json?key=${encodeURIComponent(apiKey.trim())}`;
}

export function createMapTilerSatelliteStyle(apiKey: string): StyleSpecification {
  return {
    version: 8,
    name: "MapTiler Satellite — subdued",
    sources: {
      [MAPTILER_SATELLITE_SOURCE_ID]: {
        type: "raster",
        url: mapTilerSatelliteTileJsonUrl(apiKey),
        tileSize: 256,
        bounds: [103.535, 1.144, 104.502, 1.494],
        attribution: MAPTILER_ATTRIBUTION,
      },
    },
    layers: [
      {
        id: "maptiler-satellite-basemap",
        type: "raster",
        source: MAPTILER_SATELLITE_SOURCE_ID,
        paint: {
          "raster-saturation": -0.32,
          "raster-contrast": -0.08,
          "raster-brightness-min": 0.08,
          "raster-brightness-max": 0.88,
          "raster-opacity": 0.92,
        },
      },
    ],
  };
}

export function resolveMapStyle(configuredStyle?: string) {
  if (!configuredStyle || configuredStyle === "onemap-grey") {
    return ONEMAP_GREY_STYLE;
  }
  if (configuredStyle === "test") {
    return TEST_MAP_STYLE;
  }
  return configuredStyle;
}

export function canUseMapTilerSatellite(configuredStyle?: string, apiKey?: string) {
  if (!apiKey?.trim()) return false;
  if (configuredStyle === "test") return apiKey === "test";
  return !configuredStyle || configuredStyle === "onemap-grey";
}

export function resolveBasemapStyle(
  mode: BasemapMode,
  configuredStyle?: string,
  mapTilerApiKey?: string,
) {
  if (mode !== "satellite" || !canUseMapTilerSatellite(configuredStyle, mapTilerApiKey)) {
    return resolveMapStyle(configuredStyle);
  }
  if (configuredStyle === "test") return TEST_MAP_STYLE;
  return createMapTilerSatelliteStyle(mapTilerApiKey!);
}

export const usesDeterministicTestStyle = (configuredStyle?: string) =>
  configuredStyle === "test";

export const usesProjectedNameLabels = (configuredStyle?: string) =>
  !configuredStyle ||
  configuredStyle === "onemap-grey" ||
  usesDeterministicTestStyle(configuredStyle);
