import type {
  PlaceNameRepository,
  PublishedReadOptions,
} from "@/application/place-names/place-name-repository";
import type {
  CreatePlaceNameInput,
  PlaceName,
  ViewportBounds,
} from "@/domain/place-names/place-name";
import type {
  PlaceName as PrismaPlaceName,
  PrismaClient,
} from "@/generated/prisma/client";

const DEFAULT_LIMIT = 200;
const MAX_LIMIT = 500;

const limitFrom = (options?: PublishedReadOptions) =>
  Math.min(Math.max(options?.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);

const toDomain = (record: PrismaPlaceName): PlaceName => ({
  ...record,
  locationPrecision: record.locationPrecision,
});

const coordinateWhere = (bounds: ViewportBounds) => ({
  displayLatitude: {
    gte: bounds.minLatitude,
    lte: bounds.maxLatitude,
  },
  displayLongitude: {
    gte: bounds.minLongitude,
    lte: bounds.maxLongitude,
  },
});

export class PrismaPlaceNameRepository implements PlaceNameRepository {
  constructor(private readonly client: PrismaClient) {}

  async create(input: CreatePlaceNameInput): Promise<PlaceName> {
    const record = await this.client.placeName.create({
      data: {
        name: input.name,
        story: input.story ?? null,
        memoryDate: input.memoryDate ?? null,
        displayLatitude: input.displayLatitude,
        displayLongitude: input.displayLongitude,
        locationPrecision: input.locationPrecision,
      },
    });

    return toDomain(record);
  }

  async findPublishedById(id: string): Promise<PlaceName | null> {
    const record = await this.client.placeName.findUnique({ where: { id } });
    return record ? toDomain(record) : null;
  }

  async findAllPublishedInViewport(
    bounds: ViewportBounds,
  ): Promise<PlaceName[]> {
    const records = await this.client.placeName.findMany({
      where: coordinateWhere(bounds),
    });

    return records.map(toDomain);
  }

  async findNewestPublishedInViewport(
    bounds: ViewportBounds,
    options?: PublishedReadOptions,
  ): Promise<PlaceName[]> {
    const records = await this.client.placeName.findMany({
      where: coordinateWhere(bounds),
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      take: limitFrom(options),
    });

    return records.map(toDomain);
  }

  async findRandomPublished(random: () => number = Math.random) {
    const count = await this.client.placeName.count();

    if (count === 0) {
      return null;
    }

    const sample = Math.min(Math.max(random(), 0), 0.999_999_999);
    const record = await this.client.placeName.findFirst({
      orderBy: { id: "asc" },
      skip: Math.floor(sample * count),
    });

    return record ? toDomain(record) : null;
  }

  async findPublishedCandidatesNear(
    bounds: ViewportBounds,
    options?: PublishedReadOptions,
  ): Promise<PlaceName[]> {
    const records = await this.client.placeName.findMany({
      where: coordinateWhere(bounds),
      orderBy: [
        { displayLatitude: "asc" },
        { displayLongitude: "asc" },
        { id: "asc" },
      ],
      take: limitFrom(options),
    });

    return records.map(toDomain);
  }
}
