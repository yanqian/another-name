import { describe, expect, it } from "vitest";

import { resolveBasemapVeil } from "../../src/components/map/basemap-veil";

describe("resolveBasemapVeil", () => {
  it("keeps the broad satellite treatment through zoom 13 and clamps below it", () => {
    expect(resolveBasemapVeil({ mode: "satellite", zoom: 13, selecting: false })).toEqual({
      alpha: 0.52,
      saturation: 0.45,
      contrast: 0.88,
    });
    expect(resolveBasemapVeil({ mode: "satellite", zoom: 8, selecting: false })).toEqual(
      resolveBasemapVeil({ mode: "satellite", zoom: 13, selecting: false }),
    );
  });

  it("reveals satellite detail continuously and clamps at zoom 16", () => {
    const middle = resolveBasemapVeil({ mode: "satellite", zoom: 14.5, selecting: false });
    expect(middle.alpha).toBeCloseTo(0.3);
    expect(middle.saturation).toBeCloseTo(0.685);
    expect(middle.contrast).toBeCloseTo(0.935);
    expect(resolveBasemapVeil({ mode: "satellite", zoom: 16, selecting: false })).toEqual({
      alpha: 0.08,
      saturation: 0.92,
      contrast: 0.99,
    });
    expect(resolveBasemapVeil({ mode: "satellite", zoom: 20, selecting: false })).toEqual(
      resolveBasemapVeil({ mode: "satellite", zoom: 16, selecting: false }),
    );
  });

  it("keeps OneMap browse strength unchanged across zoom", () => {
    expect(resolveBasemapVeil({ mode: "map", zoom: 12, selecting: false })).toEqual(
      resolveBasemapVeil({ mode: "map", zoom: 18, selecting: false }),
    );
  });

  it("makes deliberate selection nearly clear regardless of basemap or zoom", () => {
    expect(resolveBasemapVeil({ mode: "map", zoom: 12, selecting: true })).toEqual({
      alpha: 0.02,
      saturation: 0.98,
      contrast: 1,
    });
    expect(resolveBasemapVeil({ mode: "satellite", zoom: 18, selecting: true })).toEqual({
      alpha: 0.02,
      saturation: 0.98,
      contrast: 1,
    });
  });
});
