import type { Coordinate } from "@/domain/locations/public-location";

export const PLACEMENT_GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10_000,
  maximumAge: 60_000,
};

export const SINGAPORE_LOCATION_BOUNDS = {
  minLatitude: 1.144,
  maxLatitude: 1.494,
  minLongitude: 103.535,
  maxLongitude: 104.502,
} as const;

const MAX_USABLE_ACCURACY_METRES = 1_000;

export type PlacementLocation = Coordinate & { accuracyMetres: number; zoom: number };

export type PlacementLocationResult =
  | { ok: true; location: PlacementLocation }
  | { ok: false; message: string };

export function placementZoomForAccuracy(accuracyMetres: number) {
  if (accuracyMetres <= 100) return 17;
  if (accuracyMetres <= 500) return 15;
  return 13;
}

export function resolvePlacementLocation(coords: GeolocationCoordinates): PlacementLocationResult {
  const latitude = coords.latitude;
  const longitude = coords.longitude;
  const accuracyMetres = coords.accuracy;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    !Number.isFinite(accuracyMetres) ||
    accuracyMetres < 0
  ) {
    return { ok: false, message: "Your browser returned an unusable location. Move the map manually or try again." };
  }

  if (
    latitude < SINGAPORE_LOCATION_BOUNDS.minLatitude ||
    latitude > SINGAPORE_LOCATION_BOUNDS.maxLatitude ||
    longitude < SINGAPORE_LOCATION_BOUNDS.minLongitude ||
    longitude > SINGAPORE_LOCATION_BOUNDS.maxLongitude
  ) {
    return { ok: false, message: "Your location is outside this Singapore map. Move the map manually to choose a place." };
  }

  if (accuracyMetres > MAX_USABLE_ACCURACY_METRES) {
    return { ok: false, message: "Your location is too uncertain to place the map. Move it manually or try again." };
  }

  return {
    ok: true,
    location: {
      latitude,
      longitude,
      accuracyMetres,
      zoom: placementZoomForAccuracy(accuracyMetres),
    },
  };
}

export function geolocationErrorMessage(error: Pick<GeolocationPositionError, "code">) {
  if (error.code === 1) {
    return "Location permission was not granted. You can still move the map manually.";
  }
  if (error.code === 3) {
    return "Finding your location took too long. Move the map manually or try again.";
  }
  return "Your location is unavailable. Move the map manually or try again.";
}

export function formatPlacementAccuracy(accuracyMetres: number) {
  const rounded = accuracyMetres < 100
    ? Math.max(1, Math.round(accuracyMetres / 5) * 5)
    : Math.round(accuracyMetres / 50) * 50;
  return `Map centred near your location (about ±${rounded.toLocaleString("en-SG")} m). Drag to refine it.`;
}
