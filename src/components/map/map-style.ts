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

export function resolveMapStyle(configuredStyle?: string) {
  if (!configuredStyle || configuredStyle === "onemap-grey") {
    return ONEMAP_GREY_STYLE;
  }
  if (configuredStyle === "test") {
    return TEST_MAP_STYLE;
  }
  return configuredStyle;
}

export const usesDeterministicTestStyle = (configuredStyle?: string) =>
  configuredStyle === "test";

export const usesProjectedNameLabels = (configuredStyle?: string) =>
  !configuredStyle ||
  configuredStyle === "onemap-grey" ||
  usesDeterministicTestStyle(configuredStyle);
