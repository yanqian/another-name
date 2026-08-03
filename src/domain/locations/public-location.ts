import type { LocationPrecision } from "@/domain/place-names/place-name";

export const EARTH_RADIUS_METRES = 6_371_008.8;
export const APPROXIMATE_MIN_METRES = 80;
export const APPROXIMATE_MAX_METRES = 150;

export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type PublicLocation = {
  displayLatitude: number;
  displayLongitude: number;
  locationPrecision: LocationPrecision;
};

export type RandomSource = () => number;

const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;
const radiansToDegrees = (radians: number) => (radians * 180) / Math.PI;

const normalizeLongitude = (longitude: number) =>
  ((longitude + 540) % 360) - 180;

const sample = (random: RandomSource) => {
  const value = random();

  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("Random source must return a finite value in [0, 1).");
  }

  return value;
};

export function destinationCoordinate(
  origin: Coordinate,
  distanceMetres: number,
  bearingRadians: number,
): Coordinate {
  const angularDistance = distanceMetres / EARTH_RADIUS_METRES;
  const latitude = degreesToRadians(origin.latitude);
  const longitude = degreesToRadians(origin.longitude);
  const destinationLatitude = Math.asin(
    Math.sin(latitude) * Math.cos(angularDistance) +
      Math.cos(latitude) *
        Math.sin(angularDistance) *
        Math.cos(bearingRadians),
  );
  const destinationLongitude =
    longitude +
    Math.atan2(
      Math.sin(bearingRadians) *
        Math.sin(angularDistance) *
        Math.cos(latitude),
      Math.cos(angularDistance) -
        Math.sin(latitude) * Math.sin(destinationLatitude),
    );

  return {
    latitude: radiansToDegrees(destinationLatitude),
    longitude: normalizeLongitude(radiansToDegrees(destinationLongitude)),
  };
}

export function selectPublicLocation(
  selected: Coordinate,
  precision: LocationPrecision,
  random: RandomSource = Math.random,
): PublicLocation {
  if (precision === "Exact") {
    return {
      displayLatitude: selected.latitude,
      displayLongitude: selected.longitude,
      locationPrecision: "Exact",
    };
  }

  const radialSample = sample(random);
  const bearing = sample(random) * Math.PI * 2;
  const distance = Math.sqrt(
    APPROXIMATE_MIN_METRES ** 2 +
      radialSample *
        (APPROXIMATE_MAX_METRES ** 2 - APPROXIMATE_MIN_METRES ** 2),
  );
  const publicCoordinate = destinationCoordinate(selected, distance, bearing);

  return {
    displayLatitude: publicCoordinate.latitude,
    displayLongitude: publicCoordinate.longitude,
    locationPrecision: "Approximate",
  };
}

export function locationPrecisionWording(precision: LocationPrecision) {
  return precision === "Exact"
    ? "Exact location — the point confirmed on the map is public."
    : "Approximate location — the public point is shifted about 80–150 metres.";
}
