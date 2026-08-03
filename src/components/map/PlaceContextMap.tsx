"use client";

import * as maplibregl from "maplibre-gl";
import { useEffect, useRef } from "react";

import { TEST_MAP_STYLE } from "@/components/map/place-name-display";

export function PlaceContextMap({ latitude, longitude, name }: { latitude: number; longitude: number; name: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: process.env.NEXT_PUBLIC_MAP_STYLE_URL === "test" ? TEST_MAP_STYLE : process.env.NEXT_PUBLIC_MAP_STYLE_URL ?? "https://demotiles.maplibre.org/style.json",
      center: [longitude, latitude],
      zoom: 15,
      interactive: false,
      attributionControl: { compact: false },
    });
    const installPoint = () => {
      if (map.getSource("place-context")) return;
      map.addSource("place-context", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [longitude, latitude] } } });
      map.addLayer({ id: "place-context-point", type: "circle", source: "place-context", paint: { "circle-radius": 5, "circle-color": "#6f442d", "circle-stroke-width": 2, "circle-stroke-color": "#f4f0e5" } });
    };
    map.on("style.load", installPoint);
    return () => map.remove();
  }, [latitude, longitude]);

  return <div ref={containerRef} className="place-context-map" aria-label={`Public map context for ${name}`} />;
}
