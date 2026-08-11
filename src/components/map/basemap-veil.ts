import type { BasemapMode } from "@/components/map/map-style";

export type BasemapVeil = {
  alpha: number;
  saturation: number;
  contrast: number;
};

const BROAD_VEIL: BasemapVeil = {
  alpha: 0.52,
  saturation: 0.45,
  contrast: 0.88,
};

const DETAILED_SATELLITE_VEIL: BasemapVeil = {
  alpha: 0.08,
  saturation: 0.92,
  contrast: 0.99,
};

const SELECTING_VEIL: BasemapVeil = {
  alpha: 0.02,
  saturation: 0.98,
  contrast: 1,
};

const SATELLITE_FADE_START_ZOOM = 13;
const SATELLITE_FADE_END_ZOOM = 16;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const interpolate = (start: number, end: number, progress: number) =>
  start + (end - start) * progress;

export function resolveBasemapVeil({
  mode,
  zoom,
  selecting,
}: {
  mode: BasemapMode;
  zoom: number;
  selecting: boolean;
}): BasemapVeil {
  if (selecting) return SELECTING_VEIL;
  if (mode === "map") return BROAD_VEIL;

  const progress = clamp01(
    (zoom - SATELLITE_FADE_START_ZOOM) /
      (SATELLITE_FADE_END_ZOOM - SATELLITE_FADE_START_ZOOM),
  );

  if (progress === 0) return BROAD_VEIL;
  if (progress === 1) return DETAILED_SATELLITE_VEIL;

  return {
    alpha: interpolate(BROAD_VEIL.alpha, DETAILED_SATELLITE_VEIL.alpha, progress),
    saturation: interpolate(
      BROAD_VEIL.saturation,
      DETAILED_SATELLITE_VEIL.saturation,
      progress,
    ),
    contrast: interpolate(
      BROAD_VEIL.contrast,
      DETAILED_SATELLITE_VEIL.contrast,
      progress,
    ),
  };
}
