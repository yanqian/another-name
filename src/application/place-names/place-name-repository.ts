import type {
  CreatePlaceNameInput,
  PlaceName,
  ViewportBounds,
} from "@/domain/place-names/place-name";

export type PublishedReadOptions = {
  limit?: number;
};

export interface PlaceNameRepository {
  create(input: CreatePlaceNameInput): Promise<PlaceName>;
  findPublishedById(id: string): Promise<PlaceName | null>;
  findAllPublishedInViewport(bounds: ViewportBounds): Promise<PlaceName[]>;
  findNewestPublishedInViewport(
    bounds: ViewportBounds,
    options?: PublishedReadOptions,
  ): Promise<PlaceName[]>;
  findRandomPublished(random?: () => number): Promise<PlaceName | null>;
  findPublishedCandidatesNear(
    bounds: ViewportBounds,
    options?: PublishedReadOptions,
  ): Promise<PlaceName[]>;
}
