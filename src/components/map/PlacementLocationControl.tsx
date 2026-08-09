"use client";

import { useEffect, useRef, useState } from "react";

import {
  formatPlacementAccuracy,
  geolocationErrorMessage,
  PLACEMENT_GEOLOCATION_OPTIONS,
  resolvePlacementLocation,
  type PlacementLocation,
} from "@/components/map/placement-geolocation";

type LocateState =
  | { kind: "idle"; message: "" }
  | { kind: "locating"; message: string }
  | { kind: "success" | "error"; message: string };

export function PlacementLocationControl({
  onLocated,
}: {
  onLocated: (location: PlacementLocation) => void;
}) {
  const requestRef = useRef(0);
  const [state, setState] = useState<LocateState>({ kind: "idle", message: "" });

  useEffect(() => () => {
    requestRef.current += 1;
  }, []);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setState({
        kind: "error",
        message: "Location is not supported by this browser. You can still move the map manually.",
      });
      return;
    }

    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setState({ kind: "locating", message: "Finding your location…" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (requestRef.current !== requestId) return;
        const result = resolvePlacementLocation(coords);
        if (!result.ok) {
          setState({ kind: "error", message: result.message });
          return;
        }
        onLocated(result.location);
        setState({
          kind: "success",
          message: formatPlacementAccuracy(result.location.accuracyMetres),
        });
      },
      (error) => {
        if (requestRef.current !== requestId) return;
        setState({ kind: "error", message: geolocationErrorMessage(error) });
      },
      PLACEMENT_GEOLOCATION_OPTIONS,
    );
  };

  return (
    <div className="placement-location">
      <button type="button" onClick={locate} disabled={state.kind === "locating"}>
        {state.kind === "locating" ? "Locating…" : "Locate me"}
      </button>
      {state.message && (
        <p
          className={`placement-location-status ${state.kind === "error" ? "is-error" : ""}`}
          role={state.kind === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
