import {
  EARTH_RADIUS_METRES,
  type Coordinate,
} from "@/domain/locations/public-location";
import type { ViewportBounds } from "@/domain/place-names/place-name";

const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;
const radiansToDegrees = (radians: number) => (radians * 180) / Math.PI;

export function haversineDistanceMetres(
  first: Coordinate,
  second: Coordinate,
) {
  const firstLatitude = degreesToRadians(first.latitude);
  const secondLatitude = degreesToRadians(second.latitude);
  const latitudeDelta = secondLatitude - firstLatitude;
  const longitudeDelta = degreesToRadians(second.longitude - first.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;

  return (
    2 *
    EARTH_RADIUS_METRES *
    Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
}

export function boundingBoxAround(
  centre: Coordinate,
  radiusMetres: number,
): ViewportBounds {
  const latitudeDelta = radiansToDegrees(radiusMetres / EARTH_RADIUS_METRES);
  const cosine = Math.cos(degreesToRadians(centre.latitude));
  const longitudeDelta =
    Math.abs(cosine) < 1e-12
      ? 180
      : Math.min(180, latitudeDelta / Math.abs(cosine));

  return {
    minLatitude: Math.max(-90, centre.latitude - latitudeDelta),
    maxLatitude: Math.min(90, centre.latitude + latitudeDelta),
    minLongitude: Math.max(-180, centre.longitude - longitudeDelta),
    maxLongitude: Math.min(180, centre.longitude + longitudeDelta),
  };
}
