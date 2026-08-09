// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PlacementLocationControl } from "@/components/map/PlacementLocationControl";
import { PLACEMENT_GEOLOCATION_OPTIONS } from "@/components/map/placement-geolocation";

const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, "geolocation");

function position(latitude = 1.3521, longitude = 103.8198, accuracy = 25): GeolocationPosition {
  return {
    coords: {
      latitude,
      longitude,
      accuracy,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
      toJSON: () => ({}),
    },
    timestamp: 0,
    toJSON: () => ({}),
  };
}

function installGeolocation(getCurrentPosition: Geolocation["getCurrentPosition"]) {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition, watchPosition: vi.fn(), clearWatch: vi.fn() },
  });
}

afterEach(() => {
  cleanup();
  if (originalGeolocation) {
    Object.defineProperty(navigator, "geolocation", originalGeolocation);
  } else {
    Reflect.deleteProperty(navigator, "geolocation");
  }
});

describe("PlacementLocationControl", () => {
  it("waits for an explicit action, requests one position, and reports success", async () => {
    const onLocated = vi.fn();
    const getCurrentPosition = vi.fn<Geolocation["getCurrentPosition"]>((success, _error, options) => {
      expect(options).toEqual(PLACEMENT_GEOLOCATION_OPTIONS);
      success(position());
    });
    installGeolocation(getCurrentPosition);

    render(<PlacementLocationControl onLocated={onLocated} />);
    expect(getCurrentPosition).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Locate me" }));

    await waitFor(() => expect(onLocated).toHaveBeenCalledTimes(1));
    expect(onLocated).toHaveBeenCalledWith({
      latitude: 1.3521,
      longitude: 103.8198,
      accuracyMetres: 25,
      zoom: 17,
    });
    expect(screen.getByRole("status").textContent).toContain("about ±25 m");
  });

  it("shows permission denial and permits a successful retry", async () => {
    const onLocated = vi.fn();
    let attempt = 0;
    installGeolocation(vi.fn((success, error) => {
      attempt += 1;
      if (attempt === 1) {
        error?.({ code: 1 } as GeolocationPositionError);
      } else {
        success(position(1.3, 103.8, 300));
      }
    }));

    render(<PlacementLocationControl onLocated={onLocated} />);
    fireEvent.click(screen.getByRole("button", { name: "Locate me" }));
    expect((await screen.findByRole("alert")).textContent).toContain("permission was not granted");
    fireEvent.click(screen.getByRole("button", { name: "Locate me" }));
    await waitFor(() => expect(onLocated).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status").textContent).toContain("Drag to refine it");
  });

  it("keeps manual placement available when the API is unsupported", async () => {
    Reflect.deleteProperty(navigator, "geolocation");
    render(<PlacementLocationControl onLocated={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Locate me" }));
    expect((await screen.findByRole("alert")).textContent).toContain("move the map manually");
  });
});
