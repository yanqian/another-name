import type { PlaceNameRepository } from "@/application/place-names/place-name-repository";
import {
  boundingBoxAround,
  haversineDistanceMetres,
} from "@/domain/locations/distance";
import type { PlaceName } from "@/domain/place-names/place-name";

export const NEARBY_RADIUS_METRES = 300;
export const NEARBY_RESULT_LIMIT = 8;

export type NearbyPlaceName = {
  placeName: PlaceName;
  distanceMetres: number;
};

export async function findNearbyPlaceNames(
  repository: PlaceNameRepository,
  current: PlaceName,
): Promise<NearbyPlaceName[]> {
  const centre = {
    latitude: current.displayLatitude,
    longitude: current.displayLongitude,
  };
  const candidates = await repository.findPublishedCandidatesNear(
    boundingBoxAround(centre, NEARBY_RADIUS_METRES),
    { limit: 500 },
  );

  return candidates
    .filter((candidate) => candidate.id !== current.id)
    .map((placeName) => ({
      placeName,
      distanceMetres: haversineDistanceMetres(centre, {
        latitude: placeName.displayLatitude,
        longitude: placeName.displayLongitude,
      }),
    }))
    .filter(
      ({ distanceMetres }) =>
        distanceMetres <= NEARBY_RADIUS_METRES + Number.EPSILON * 1_000,
    )
    .sort(
      (first, second) =>
        first.distanceMetres - second.distanceMetres ||
        first.placeName.id.localeCompare(second.placeName.id),
    )
    .slice(0, NEARBY_RESULT_LIMIT);
}
