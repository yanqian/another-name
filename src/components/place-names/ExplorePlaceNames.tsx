"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { PublicPlaceNameDetail } from "@/application/place-names/public-contracts";

export type ExploreMode = "area" | "newest" | "random";

type Bounds = {
  minLatitude: string;
  maxLatitude: string;
  minLongitude: string;
  maxLongitude: string;
};

const WORLD: Bounds = {
  minLatitude: "-90",
  maxLatitude: "90",
  minLongitude: "-180",
  maxLongitude: "180",
};

export function exploreRequest(mode: ExploreMode, area: Bounds) {
  if (mode === "random") return "/api/place-names/random";
  const query = new URLSearchParams({ ...(mode === "newest" ? WORLD : area), limit: "40" });
  return `/api/place-names/explore?${query}`;
}

export function ExplorePlaceNames({ initialMode, area }: { initialMode: ExploreMode; area: Bounds }) {
  const [mode, setMode] = useState(initialMode);
  const [items, setItems] = useState<PublicPlaceNameDetail[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(exploreRequest(mode, area), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Explore request failed");
        const payload = (await response.json()) as { items?: PublicPlaceNameDetail[]; item?: PublicPlaceNameDetail | null };
        return mode === "random" ? (payload.item ? [payload.item] : []) : (payload.items ?? []);
      })
      .then((nextItems) => {
        setItems(nextItems);
        setState(nextItems.length ? "ready" : "empty");
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) setState("error");
      });
    return () => controller.abort();
  }, [area, mode, retry]);

  const chooseMode = (nextMode: ExploreMode) => {
    setState("loading");
    setMode(nextMode);
  };

  return (
    <main className="explore-page">
      <header className="text-page-header">
        <Link href="/">Another Name</Link>
        <nav><Link href="/about">About the artwork</Link></nav>
      </header>
      <section className="explore-intro">
        <p className="place-detail-kicker">Explore as text</p>
        <h1>Names people hold for places</h1>
        <p>English guides this first version. Every language and every complete name belongs here.</p>
      </section>
      <nav className="explore-modes" aria-label="Explore modes">
        <button aria-pressed={mode === "area"} onClick={() => chooseMode("area")}>Current map area</button>
        <button aria-pressed={mode === "newest"} onClick={() => chooseMode("newest")}>Newest</button>
        <button aria-pressed={mode === "random"} onClick={() => chooseMode("random")}>Random</button>
      </nav>
      <div className="explore-status" aria-live="polite">
        {state === "loading" && <p>Listening for names…</p>}
        {state === "empty" && <p>No names are held in this view yet.</p>}
        {state === "error" && <p>The names could not be reached. <button onClick={() => { setState("loading"); setRetry((value) => value + 1); }}>Try again</button></p>}
      </div>
      {state === "ready" && (
        <ul className="explore-list">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={item.detailUrl}>{item.name}</Link>
              {item.story && <p>{item.story}</p>}
              <span>{item.locationPrecision}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
