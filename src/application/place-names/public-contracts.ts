import { locationPrecisionWording } from "@/domain/locations/public-location";
import type { PlaceName } from "@/domain/place-names/place-name";

export type PublicPlaceNameLabel = {
  id: string;
  name: string;
  displayLatitude: number;
  displayLongitude: number;
  locationPrecision: PlaceName["locationPrecision"];
  detailUrl: string;
};

export type PublicPlaceNameDetail = PublicPlaceNameLabel & {
  story: string | null;
  memoryDate: string | null;
  createdAt: string;
  publishedAt: string;
  locationPrecisionWording: string;
};

export type PublicNearbyPlaceName = PublicPlaceNameLabel & {
  distanceMetres: number;
};

const detailUrl = (id: string) => `/place/${id}`;

export const toPublicLabel = (placeName: PlaceName): PublicPlaceNameLabel => ({
  id: placeName.id,
  name: placeName.name,
  displayLatitude: placeName.displayLatitude,
  displayLongitude: placeName.displayLongitude,
  locationPrecision: placeName.locationPrecision,
  detailUrl: detailUrl(placeName.id),
});

export const toPublicDetail = (placeName: PlaceName): PublicPlaceNameDetail => ({
  ...toPublicLabel(placeName),
  story: placeName.story,
  memoryDate: placeName.memoryDate
    ? placeName.memoryDate.toISOString().slice(0, 10)
    : null,
  createdAt: placeName.createdAt.toISOString(),
  publishedAt: placeName.publishedAt.toISOString(),
  locationPrecisionWording: locationPrecisionWording(
    placeName.locationPrecision,
  ),
});
