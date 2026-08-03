export const LOCATION_PRECISIONS = ["Exact", "Approximate"] as const;

export type LocationPrecision = (typeof LOCATION_PRECISIONS)[number];

export type PlaceName = {
  id: string;
  name: string;
  story: string | null;
  memoryDate: Date | null;
  displayLatitude: number;
  displayLongitude: number;
  locationPrecision: LocationPrecision;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date;
};

export type CreatePlaceNameInput = {
  name: string;
  story?: string;
  memoryDate?: Date;
  displayLatitude: number;
  displayLongitude: number;
  locationPrecision: LocationPrecision;
};

export type ViewportBounds = {
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
};
