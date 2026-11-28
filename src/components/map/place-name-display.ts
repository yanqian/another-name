import type { PublicPlaceNameLabel } from "@/application/place-names/public-contracts";

export type PlaceNameDisplayGroup = {
  key: string;
  latitude: number;
  longitude: number;
  names: PublicPlaceNameLabel[];
  label: string;
  minZoom: number;
  sortKey: number;
};

export type ProjectedPlaceNameGroup = PlaceNameDisplayGroup & {
  x: number;
  y: number;
};

const stableNumber = (value: string) => {
  let hash = 2_166_136_261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16_777_619);
  }
  return hash >>> 0;
};

const coordinateKey = (place: PublicPlaceNameLabel) =>
  `${place.displayLatitude.toFixed(7)},${place.displayLongitude.toFixed(7)}`;

const toDisplayGroup = (
  key: string,
  names: PublicPlaceNameLabel[],
): PlaceNameDisplayGroup => {
  const orderedNames = names.toSorted((first, second) =>
    first.id.localeCompare(second.id),
  );
  const longestName = Math.max(...orderedNames.map(({ name }) => name.length));
  const sortKey = stableNumber(key) % 10_000;
  return {
    key,
    latitude: orderedNames[0].displayLatitude,
    longitude: orderedNames[0].displayLongitude,
    names: orderedNames,
    label: orderedNames.map(({ name }) => name).join("\n"),
    minZoom: Math.min(15, 10 + (sortKey % 3) + (longestName > 34 ? 1 : 0)),
    sortKey,
  };
};

export function groupPlaceNameLabels(labels: PublicPlaceNameLabel[]) {
  const grouped = new Map<string, PublicPlaceNameLabel[]>();

  for (const label of labels) {
    const key = coordinateKey(label);
    grouped.set(key, [...(grouped.get(key) ?? []), label]);
  }

  return [...grouped.entries()]
    .map(([key, names]) => toDisplayGroup(key, names))
    .toSorted(
      (first, second) =>
        first.sortKey - second.sortKey || first.key.localeCompare(second.key),
    );
}

export const batchPlaceNameLabels = (
  labels: readonly PublicPlaceNameLabel[],
  nominalSize = 20,
) => {
  if (labels.length === 0) return [];

  const safeSize = Math.max(1, Math.trunc(nominalSize));
  const grouped = new Map<string, PublicPlaceNameLabel[]>();
  for (const label of labels) {
    const key = coordinateKey(label);
    grouped.set(key, [...(grouped.get(key) ?? []), label]);
  }

  const batches: PlaceNameDisplayGroup[][] = [];
  let batch: PlaceNameDisplayGroup[] = [];
  let batchNameCount = 0;

  for (const [key, names] of grouped) {
    const group = toDisplayGroup(key, names);
    if (group.names.length > safeSize) {
      if (batch.length > 0) batches.push(batch);
      batches.push([group]);
      batch = [];
      batchNameCount = 0;
      continue;
    }
    batch.push(group);
    batchNameCount += group.names.length;
    if (batchNameCount >= safeSize) {
      batches.push(batch);
      batch = [];
      batchNameCount = 0;
    }
  }

  if (batch.length > 0) batches.push(batch);
  return batches;
};

export const viewportDatasetSignature = (
  labels: readonly PublicPlaceNameLabel[],
) => labels.map(({ id }) => id).join("|");

export const resolveViewportBatchIndex = ({
  previousSignature,
  nextSignature,
  currentIndex,
  batchCount,
}: {
  previousSignature: string;
  nextSignature: string;
  currentIndex: number;
  batchCount: number;
}) => previousSignature === nextSignature
  ? Math.min(Math.max(currentIndex, 0), Math.max(0, batchCount - 1))
  : 0;

export function toPlaceNameGeoJson(groups: PlaceNameDisplayGroup[]) {
  return {
    type: "FeatureCollection" as const,
    features: groups.map((group) => ({
      type: "Feature" as const,
      id: group.key,
      geometry: {
        type: "Point" as const,
        coordinates: [group.longitude, group.latitude],
      },
      properties: {
        key: group.key,
        label: group.label,
        count: group.names.length,
        minZoom: group.minZoom,
        sortKey: group.sortKey,
      },
    })),
  };
}

export function declutterProjectedGroups(
  groups: ProjectedPlaceNameGroup[],
  viewport: { width: number; height: number },
) {
  const occupied: Array<{ left: number; right: number; top: number; bottom: number }> = [];

  return groups
    .toSorted((first, second) => first.sortKey - second.sortKey || first.key.localeCompare(second.key))
    .filter((group) => {
      const longestLine = Math.max(...group.names.map(({ name }) => [...name].length));
      const width = Math.min(360, Math.max(96, longestLine * 8 + 24));
      const height = group.names.length * 22 + 18;
      const box = {
        left: group.x - width / 2,
        right: group.x + width / 2,
        top: group.y - 6,
        bottom: group.y + height,
      };
      const insideViewport =
        box.left >= 8 &&
        box.right <= viewport.width - 8 &&
        box.top >= 64 &&
        box.bottom <= viewport.height - 54;
      const overlaps = occupied.some(
        (other) =>
          box.left < other.right + 8 &&
          box.right > other.left - 8 &&
          box.top < other.bottom + 8 &&
          box.bottom > other.top - 8,
      );

      if (!insideViewport || overlaps) return false;
      occupied.push(box);
      return true;
    });
}

export const TEST_MAP_STYLE = {
  version: 8 as const,
  sources: {},
  layers: [
    {
      id: "background",
      type: "background" as const,
      paint: { "background-color": "#e9e5d9" },
    },
  ],
};
