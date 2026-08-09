import { describe, expect, it } from "vitest";

import {
  formatPlacementAccuracy,
  geolocationErrorMessage,
  PLACEMENT_GEOLOCATION_OPTIONS,
  placementZoomForAccuracy,
  resolvePlacementLocation,
} from "@/components/map/placement-geolocation";

function coords(latitude: number, longitude: number, accuracy: number): GeolocationCoordinates {
  return {
    latitude,
    longitude,
    accuracy,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
    toJSON: () => ({}),
  };
}

describe("placement geolocation", () => {
  it("accepts a usable Singapore position and chooses zoom from reported accuracy", () => {
    expect(resolvePlacementLocation(coords(1.3521, 103.8198, 25))).toEqual({
      ok: true,
      location: {
        latitude: 1.3521,
        longitude: 103.8198,
        accuracyMetres: 25,
        zoom: 17,
      },
    });
    expect(placementZoomForAccuracy(100)).toBe(17);
    expect(placementZoomForAccuracy(101)).toBe(15);
    expect(placementZoomForAccuracy(501)).toBe(13);
  });

  it("leaves the map unchanged for outside, invalid, or overly uncertain results", () => {
    expect(resolvePlacementLocation(coords(51.5, -0.1, 20))).toEqual({
      ok: false,
      message: "Your location is outside this Singapore map. Move the map manually to choose a place.",
    });
    expect(resolvePlacementLocation(coords(1.3521, 103.8198, 1_001))).toEqual({
      ok: false,
      message: "Your location is too uncertain to place the map. Move it manually or try again.",
    });
    expect(resolvePlacementLocation(coords(Number.NaN, 103.8198, 20)).ok).toBe(false);
  });

  it("uses finite acquisition options and accessible feedback copy", () => {
    expect(PLACEMENT_GEOLOCATION_OPTIONS).toEqual({
      enableHighAccuracy: true,
      timeout: 10_000,
      maximumAge: 60_000,
    });
    expect(geolocationErrorMessage({ code: 1 })).toContain("permission");
    expect(geolocationErrorMessage({ code: 2 })).toContain("unavailable");
    expect(geolocationErrorMessage({ code: 3 })).toContain("too long");
    expect(formatPlacementAccuracy(27)).toBe(
      "Map centred near your location (about ±25 m). Drag to refine it.",
    );
  });
});
