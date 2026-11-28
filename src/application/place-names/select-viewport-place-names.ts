import type { PlaceName, ViewportBounds } from "@/domain/place-names/place-name";

export const DEFAULT_VIEWPORT_NAME_BUDGET = 200;
export const MAX_VIEWPORT_NAME_BUDGET = 500;

type CoordinateGroup = {
  latitude: number;
  longitude: number;
  items: PlaceName[];
};

export type ViewportSelection = {
  items: PlaceName[];
  total: number;
  returned: number;
  partial: boolean;
};

const coordinateKey = (latitude: number, longitude: number) =>
  `${latitude.toFixed(7)}:${longitude.toFixed(7)}`;

const stableSpatialHash = (row: number, column: number) => {
  let hash = 2_166_136_261;
  for (const character of `${row}:${column}`) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16_777_619);
  }
  return hash >>> 0;
};

const bucketIndex = (value: number, minimum: number, maximum: number, side: number) => {
  if (maximum === minimum) return 0;
  const normalized = (value - minimum) / (maximum - minimum);
  return Math.min(side - 1, Math.max(0, Math.floor(normalized * side)));
};

const compareGroups = (first: CoordinateGroup, second: CoordinateGroup) =>
  first.latitude - second.latitude ||
  first.longitude - second.longitude ||
  first.items[0].id.localeCompare(second.items[0].id);

export const selectViewportPlaceNames = (
  candidates: readonly PlaceName[],
  bounds: ViewportBounds,
  budget = DEFAULT_VIEWPORT_NAME_BUDGET,
): ViewportSelection => {
  const boundedBudget = Math.min(
    MAX_VIEWPORT_NAME_BUDGET,
    Math.max(1, Math.trunc(budget)),
  );
  const groupsByCoordinate = new Map<string, CoordinateGroup>();

  for (const candidate of candidates) {
    if (
      candidate.displayLatitude < bounds.minLatitude ||
      candidate.displayLatitude > bounds.maxLatitude ||
      candidate.displayLongitude < bounds.minLongitude ||
      candidate.displayLongitude > bounds.maxLongitude
    ) {
      continue;
    }

    const key = coordinateKey(
      candidate.displayLatitude,
      candidate.displayLongitude,
    );
    const group = groupsByCoordinate.get(key);
    if (group) {
      group.items.push(candidate);
    } else {
      groupsByCoordinate.set(key, {
        latitude: Number(candidate.displayLatitude.toFixed(7)),
        longitude: Number(candidate.displayLongitude.toFixed(7)),
        items: [candidate],
      });
    }
  }

  const groups = [...groupsByCoordinate.values()];
  for (const group of groups) {
    group.items.sort((first, second) => first.id.localeCompare(second.id));
  }

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);
  if (total <= boundedBudget) {
    const items = groups.sort(compareGroups).flatMap((group) => group.items);
    return { items, total, returned: total, partial: false };
  }

  // At most `budget` cells ensures one pass can represent every occupied region.
  const side = Math.max(1, Math.floor(Math.sqrt(boundedBudget)));
  const buckets = new Map<string, {
    row: number;
    column: number;
    groups: CoordinateGroup[];
  }>();

  for (const group of groups) {
    const row = bucketIndex(
      group.latitude,
      bounds.minLatitude,
      bounds.maxLatitude,
      side,
    );
    const column = bucketIndex(
      group.longitude,
      bounds.minLongitude,
      bounds.maxLongitude,
      side,
    );
    const key = `${row}:${column}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.groups.push(group);
    } else {
      buckets.set(key, { row, column, groups: [group] });
    }
  }

  const orderedBuckets = [...buckets.values()].sort((first, second) =>
    stableSpatialHash(first.row, first.column) -
      stableSpatialHash(second.row, second.column) ||
    first.row - second.row ||
    first.column - second.column,
  );
  for (const bucket of orderedBuckets) bucket.groups.sort(compareGroups);

  const selected: PlaceName[] = [];
  const rounds = Math.max(...orderedBuckets.map((bucket) => bucket.groups.length));
  for (let round = 0; round < rounds && selected.length < boundedBudget; round += 1) {
    for (const bucket of orderedBuckets) {
      const group = bucket.groups[round];
      if (!group) continue;
      selected.push(...group.items);
      if (selected.length >= boundedBudget) break;
    }
  }

  return {
    items: selected,
    total,
    returned: selected.length,
    partial: selected.length < total,
  };
};
