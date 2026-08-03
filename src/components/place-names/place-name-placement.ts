import {
  selectPublicLocation,
  type Coordinate,
  type RandomSource,
} from "@/domain/locations/public-location";
import type { LocationPrecision } from "@/domain/place-names/place-name";

export type PlacementFields = {
  name: string;
  story: string;
  memoryDate: string;
  locationPrecision: LocationPrecision;
};

export function buildPlaceNamePayload(
  fields: PlacementFields,
  selected: Coordinate,
  random: RandomSource = Math.random,
) {
  const publicLocation = selectPublicLocation(
    selected,
    fields.locationPrecision,
    random,
  );

  return {
    name: fields.name,
    ...(fields.story ? { story: fields.story } : {}),
    ...(fields.memoryDate ? { memoryDate: fields.memoryDate } : {}),
    ...publicLocation,
  };
}
