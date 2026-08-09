import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { buildPlaceNamePayload } from "@/components/place-names/place-name-placement";

const selected = { latitude: 1.29027, longitude: 103.851959 };

describe("place-name placement payload", () => {
  it("defaults can produce a deterministic public-only Approximate payload", () => {
    const values = [0, 0];
    const payload = buildPlaceNamePayload(
      {
        name: "傍晚的长椅 🌿",
        story: "",
        memoryDate: "",
        locationPrecision: "Approximate",
      },
      selected,
      () => values.shift() ?? 0,
    );

    expect(payload.name).toBe("傍晚的长椅 🌿");
    expect(payload.locationPrecision).toBe("Approximate");
    expect(payload).not.toHaveProperty("latitude");
    expect(payload).not.toHaveProperty("longitude");
    expect(payload).not.toHaveProperty("selectedPoint");
    expect(payload).not.toHaveProperty("story");
    expect(payload).not.toHaveProperty("memoryDate");
    expect(payload.displayLatitude).not.toBe(selected.latitude);
  });

  it("preserves an Exact point and optional Unicode fields", () => {
    expect(
      buildPlaceNamePayload(
        {
          name: "Same small square",
          story: "ここで待った。",
          memoryDate: "2025-06-12",
          locationPrecision: "Exact",
        },
        selected,
      ),
    ).toEqual({
      name: "Same small square",
      story: "ここで待った。",
      memoryDate: "2025-06-12",
      displayLatitude: selected.latitude,
      displayLongitude: selected.longitude,
      locationPrecision: "Exact",
    });
  });
});

describe("PlaceNamePlacement component contract", () => {
  const source = readFileSync(
    new URL("../../src/components/place-names/PlaceNamePlacement.tsx", import.meta.url),
    "utf8",
  );
  const mapSource = readFileSync(
    new URL("../../src/components/map/PlaceNameMap.tsx", import.meta.url),
    "utf8",
  );
  const locationControlSource = readFileSync(
    new URL("../../src/components/map/PlacementLocationControl.tsx", import.meta.url),
    "utf8",
  );

  it("requires deliberate entry and explains both privacy modes", () => {
    expect(mapSource).toContain("Give a place another name");
    expect(mapSource).toContain("placement-crosshair");
    expect(mapSource).toContain('type PlacementStage = "idle" | "selecting" | "writing"');
    expect(mapSource).toContain("Use this place");
    expect(mapSource).toContain('placementStage === "selecting"');
    expect(mapSource).toContain('placementStage === "writing"');
    expect(mapSource).toContain("mapRef.current?.getCenter()");
    expect(mapSource).toContain("setConfirmedPoint");
    expect(mapSource).toContain("selectedPoint={confirmedPoint}");
    expect(source).toContain('useState<LocationPrecision>("Approximate")');
    expect(source).toContain("80–150 metres");
    expect(source).toContain("original point is not sent or saved");
    expect(source).toContain("private homes, sensitive information");
  });

  it("previews irreversible publication and guards submission", () => {
    expect(source).toContain("This MVP does not support editing");
    expect(source).toContain("Place this name");
    expect(source).toContain("if (submitting) return");
    expect(source).toContain('role="alert"');
    expect(source).toContain("setSubmitting(false)");
  });

  it("requests one device position only after Locate me and preserves manual confirmation", () => {
    expect(locationControlSource).toContain("Locate me");
    expect(locationControlSource).toContain("navigator.geolocation.getCurrentPosition(");
    expect(locationControlSource).toContain("PLACEMENT_GEOLOCATION_OPTIONS");
    expect(locationControlSource).not.toContain("watchPosition(");
    expect(mapSource).toContain("map.jumpTo(nextView)");
    expect(mapSource).toContain("map.flyTo({ ...nextView, essential: false })");
    expect(locationControlSource.indexOf("navigator.geolocation.getCurrentPosition(")).toBeGreaterThan(
      locationControlSource.indexOf("const locate = () =>"),
    );
    expect(mapSource).toContain("const confirmPlacement = () =>");
    expect(mapSource).toContain("mapRef.current?.getCenter()");
  });
});
