"use client";

import { useState, type FormEvent } from "react";

import type { Coordinate } from "@/domain/locations/public-location";
import type { LocationPrecision } from "@/domain/place-names/place-name";
import { buildPlaceNamePayload } from "@/components/place-names/place-name-placement";

type Props = {
  selectedPoint: Coordinate;
  onCancel: () => void;
  onPlaced: (item: ReturnType<typeof buildPlaceNamePayload> & { id: string; detailUrl: string }) => void;
};

export function PlaceNamePlacement({ selectedPoint, onCancel, onPlaced }: Props) {
  const [step, setStep] = useState<"write" | "preview">("write");
  const [name, setName] = useState("");
  const [story, setStory] = useState("");
  const [memoryDate, setMemoryDate] = useState("");
  const [locationPrecision, setLocationPrecision] =
    useState<LocationPrecision>("Approximate");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const review = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Give this place a name before continuing.");
      return;
    }
    setStep("preview");
  };

  const placeName = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    const payload = buildPlaceNamePayload(
      { name, story, memoryDate, locationPrecision },
      selectedPoint,
    );
    try {
      const response = await fetch("/api/place-names", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        id?: string;
        detailUrl?: string;
        error?: { message?: string; issues?: Array<{ message: string }> };
      };
      if (!response.ok || !result.id || !result.detailUrl) {
        throw new Error(result.error?.issues?.[0]?.message ?? result.error?.message ?? "The name could not be placed.");
      }
      onPlaced({ ...payload, id: result.id, detailUrl: result.detailUrl });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The name could not be placed. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <aside className="placement-panel" aria-label="Give a place another name">
      {step === "write" ? (
        <form onSubmit={review} noValidate>
          <p className="placement-kicker">The crosshair marks the place</p>
          <h1>Give this place another name</h1>
          <p>Meaningful, random, serious, absurd, or unexplained names are all complete.</p>
          <label>Name <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required autoFocus /></label>
          <label>Story <span>(optional)</span><textarea value={story} onChange={(event) => setStory(event.target.value)} maxLength={2000} /></label>
          <label>Memory date <span>(optional)</span><input type="date" value={memoryDate} onChange={(event) => setMemoryDate(event.target.value)} /></label>
          <fieldset>
            <legend>How should this point be public?</legend>
            <label><input type="radio" name="precision" checked={locationPrecision === "Approximate"} onChange={() => setLocationPrecision("Approximate")} /> <strong>Approximate</strong><span>Default. Your browser shifts the public point 80–150 metres. The original point is not sent or saved.</span></label>
            <label><input type="radio" name="precision" checked={locationPrecision === "Exact"} onChange={() => setLocationPrecision("Exact")} /> <strong>Exact</strong><span>The confirmed point stays public. Do not mark private homes, sensitive information, or use it to harass anyone.</span></label>
          </fieldset>
          {error && <p className="placement-error" role="alert">{error}</p>}
          <div className="placement-actions"><button type="button" onClick={onCancel}>Cancel</button><button type="submit">Preview</button></div>
        </form>
      ) : (
        <section className="placement-preview">
          <p className="placement-kicker">Ready to place</p>
          <h1>{name}</h1>
          {story && <p>{story}</p>}
          <p><strong>{locationPrecision}</strong> public location</p>
          <p>This MVP does not support editing. Please check the name, place, and privacy choice.</p>
          {error && <p className="placement-error" role="alert">{error}</p>}
          <div className="placement-actions"><button type="button" onClick={() => setStep("write")} disabled={submitting}>Back</button><button type="button" onClick={placeName} disabled={submitting}>{submitting ? "Placing…" : "Place this name"}</button></div>
        </section>
      )}
    </aside>
  );
}
