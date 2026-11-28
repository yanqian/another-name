import { z } from "zod";

import { findNearbyPlaceNames } from "@/application/place-names/find-nearby-place-names";
import {
  ApplicationError,
  notFoundError,
  serverError,
  validationError,
} from "@/application/place-names/application-error";
import type { PlaceNameRepository } from "@/application/place-names/place-name-repository";
import {
  DEFAULT_VIEWPORT_NAME_BUDGET,
  selectViewportPlaceNames,
} from "@/application/place-names/select-viewport-place-names";
import {
  toPublicDetail,
  toPublicLabel,
  type PublicNearbyPlaceName,
} from "@/application/place-names/public-contracts";
import { createPlaceNameSchema } from "@/domain/place-names/place-name-validation";

const placeIdSchema = z.uuid();

const viewportSchema = z
  .object({
    minLatitude: z.coerce.number().finite().min(-90).max(90),
    maxLatitude: z.coerce.number().finite().min(-90).max(90),
    minLongitude: z.coerce.number().finite().min(-180).max(180),
    maxLongitude: z.coerce.number().finite().min(-180).max(180),
    limit: z.coerce.number().int().min(1).max(500).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.minLatitude > value.maxLatitude) {
      context.addIssue({
        code: "custom",
        path: ["minLatitude"],
        message: "Minimum latitude must not exceed maximum latitude.",
      });
    }
    if (value.minLongitude > value.maxLongitude) {
      context.addIssue({
        code: "custom",
        path: ["minLongitude"],
        message: "Minimum longitude must not exceed maximum longitude.",
      });
    }
  });

export class PlaceNameApplication {
  constructor(private readonly repository: PlaceNameRepository) {}

  async create(input: unknown) {
    const parsed = createPlaceNameSchema.safeParse(input);
    if (!parsed.success) {
      throw validationError(parsed.error.issues);
    }

    const created = await this.callRepository(
      () => this.repository.create(parsed.data),
      "We could not place this name. Please try again.",
    );

    return { id: created.id, detailUrl: `/place/${created.id}` };
  }

  async viewport(input: unknown) {
    const parsed = viewportSchema.safeParse(input);
    if (!parsed.success) {
      throw validationError(parsed.error.issues);
    }

    const { limit, ...bounds } = parsed.data;
    const candidates = await this.callRepository(
      () => this.repository.findAllPublishedInViewport(bounds),
      "We could not load names for this area.",
    );
    const selection = selectViewportPlaceNames(
      candidates,
      bounds,
      limit ?? DEFAULT_VIEWPORT_NAME_BUDGET,
    );

    return {
      items: selection.items.map(toPublicLabel),
      total: selection.total,
      returned: selection.returned,
      partial: selection.partial,
    };
  }

  async explore(input: unknown) {
    const parsed = viewportSchema.safeParse(input);
    if (!parsed.success) {
      throw validationError(parsed.error.issues);
    }

    const { limit, ...bounds } = parsed.data;
    const items = await this.callRepository(
      () => this.repository.findNewestPublishedInViewport(bounds, { limit: Math.min(limit ?? 40, 40) }),
      "We could not load names to explore.",
    );

    return { items: items.map(toPublicDetail) };
  }

  async detail(id: unknown) {
    const validId = this.parseId(id);
    const item = await this.callRepository(
      () => this.repository.findPublishedById(validId),
      "We could not load this place name.",
    );

    if (!item) {
      throw notFoundError();
    }

    return { item: toPublicDetail(item) };
  }

  async random() {
    const item = await this.callRepository(
      () => this.repository.findRandomPublished(),
      "We could not choose a random place name.",
    );
    return { item: item ? toPublicDetail(item) : null };
  }

  async nearby(id: unknown): Promise<{ items: PublicNearbyPlaceName[] }> {
    const validId = this.parseId(id);
    const current = await this.callRepository(
      () => this.repository.findPublishedById(validId),
      "We could not load nearby names.",
    );

    if (!current) {
      throw notFoundError();
    }

    const nearby = await this.callRepository(
      () => findNearbyPlaceNames(this.repository, current),
      "We could not load nearby names.",
    );

    return {
      items: nearby.map(({ placeName, distanceMetres }) => ({
        ...toPublicLabel(placeName),
        distanceMetres,
      })),
    };
  }

  private parseId(id: unknown) {
    const parsed = placeIdSchema.safeParse(id);
    if (!parsed.success) {
      throw validationError(parsed.error.issues);
    }
    return parsed.data;
  }

  private async callRepository<T>(operation: () => Promise<T>, message: string) {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      throw serverError(message, error);
    }
  }
}
