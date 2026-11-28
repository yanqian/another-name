"use client";

import * as maplibregl from "maplibre-gl";
import type {
  GeoJSONSource,
  Map as MapLibreMap,
  MapLayerMouseEvent,
} from "maplibre-gl";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { PublicPlaceNameLabel } from "@/application/place-names/public-contracts";
import { BasemapMenu } from "@/components/map/BasemapMenu";
import { resolveBasemapVeil } from "@/components/map/basemap-veil";
import {
  batchPlaceNameLabels,
  declutterProjectedGroups,
  groupPlaceNameLabels,
  resolveViewportBatchIndex,
  toPlaceNameGeoJson,
  type PlaceNameDisplayGroup,
  viewportDatasetSignature,
} from "@/components/map/place-name-display";
import {
  canUseMapTilerSatellite,
  MAPTILER_LOGO_URL,
  MAPTILER_SATELLITE_SOURCE_ID,
  resolveBasemapStyle,
  type BasemapMode,
  usesProjectedNameLabels,
} from "@/components/map/map-style";
import type { PlacementLocation } from "@/components/map/placement-geolocation";
import { PlacementLocationControl } from "@/components/map/PlacementLocationControl";
import { PlaceNamePlacement } from "@/components/place-names/PlaceNamePlacement";
import type { Coordinate } from "@/domain/locations/public-location";

const SOURCE_ID = "community-place-names";
const POINT_LAYER_ID = "community-place-name-points";
const LABEL_MIN_ZOOMS = [10, 11, 12, 13, 14, 15] as const;
const LABEL_LAYER_IDS = LABEL_MIN_ZOOMS.map(
  (minZoom) => `community-place-name-labels-${minZoom}`,
);
const SINGAPORE: [number, number] = [103.851959, 1.29027];

type LoadState = "loading" | "ready" | "empty" | "error";
type PlacementStage = "idle" | "selecting" | "writing";
type ViewportCounts = { total: number; returned: number; partial: boolean };

export function PlaceNameMap() {
  const configuredStyle = process.env.NEXT_PUBLIC_MAP_STYLE_URL;
  const mapTilerApiKey = process.env.NEXT_PUBLIC_MAPTILER_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const basemapModeRef = useRef<BasemapMode>("map");
  const groupsRef = useRef<PlaceNameDisplayGroup[]>([]);
  const batchesRef = useRef<PlaceNameDisplayGroup[][]>([]);
  const datasetSignatureRef = useRef("");
  const activeBatchIndexRef = useRef(0);
  const batchListRef = useRef<HTMLDivElement>(null);
  const [groups, setGroups] = useState<PlaceNameDisplayGroup[]>([]);
  const [activeBatchIndex, setActiveBatchIndex] = useState(0);
  const [batchCount, setBatchCount] = useState(0);
  const [viewportCounts, setViewportCounts] = useState<ViewportCounts>({
    total: 0,
    returned: 0,
    partial: false,
  });
  const [selected, setSelected] = useState<PlaceNameDisplayGroup | null>(null);
  const [namesOpen, setNamesOpen] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const useProjectedLabels = usesProjectedNameLabels(configuredStyle);
  const satelliteAvailable = canUseMapTilerSatellite(configuredStyle, mapTilerApiKey);
  const [basemapMode, setBasemapMode] = useState<BasemapMode>("map");
  const [mapZoom, setMapZoom] = useState(12);
  const [basemapMenuOpen, setBasemapMenuOpen] = useState(false);
  const [basemapNotice, setBasemapNotice] = useState("");
  const [projectedGroups, setProjectedGroups] = useState<
    Array<PlaceNameDisplayGroup & { x: number; y: number }>
  >([]);
  const [statementVisible, setStatementVisible] = useState(true);
  const [retry, setRetry] = useState(0);
  const [placementStage, setPlacementStage] = useState<PlacementStage>("idle");
  const [selectedPoint, setSelectedPoint] = useState<Coordinate>({
    latitude: SINGAPORE[1],
    longitude: SINGAPORE[0],
  });
  const [confirmedPoint, setConfirmedPoint] = useState<Coordinate>({
    latitude: SINGAPORE[1],
    longitude: SINGAPORE[0],
  });
  const [exploreHref, setExploreHref] = useState("/explore?mode=area");

  const showReading = useCallback((group: PlaceNameDisplayGroup) => {
    setNamesOpen(false);
    setSelected(group);
  }, []);

  const updateProjectedGroups = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const projected = groupsRef.current.map((group) => ({
        ...group,
        ...map.project([group.longitude, group.latitude]),
      }));
    const container = map.getContainer();
    setProjectedGroups(
      declutterProjectedGroups(projected, {
        width: container.clientWidth,
        height: container.clientHeight,
      }),
    );
  }, []);

  const updateSource = useCallback((nextGroups: PlaceNameDisplayGroup[]) => {
    groupsRef.current = nextGroups;
    setGroups(nextGroups);
    const source = mapRef.current?.getSource(SOURCE_ID) as GeoJSONSource | undefined;
    source?.setData(toPlaceNameGeoJson(nextGroups));
    updateProjectedGroups();
  }, [updateProjectedGroups]);

  const showBatch = useCallback((index: number, scrollToTop = false) => {
    const batches = batchesRef.current;
    const nextIndex = Math.min(Math.max(index, 0), Math.max(0, batches.length - 1));
    activeBatchIndexRef.current = nextIndex;
    setActiveBatchIndex(nextIndex);
    updateSource(batches[nextIndex] ?? []);
    if (scrollToTop) batchListRef.current?.scrollTo({ top: 0 });
  }, [updateSource]);

  const loadViewport = useCallback(async () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = map.getBounds();
    setLoadState("loading");

    try {
      const query = new URLSearchParams({
        minLatitude: String(bounds.getSouth()),
        maxLatitude: String(bounds.getNorth()),
        minLongitude: String(bounds.getWest()),
        maxLongitude: String(bounds.getEast()),
      });
      const response = await fetch(`/api/place-names?${query}`);
      if (!response.ok) throw new Error("Viewport request failed");
      const payload = (await response.json()) as {
        items: PublicPlaceNameLabel[];
        total: number;
        returned: number;
        partial: boolean;
      };
      const signature = viewportDatasetSignature(payload.items);
      const nextBatches = batchPlaceNameLabels(payload.items);
      const nextIndex = resolveViewportBatchIndex({
        previousSignature: datasetSignatureRef.current,
        nextSignature: signature,
        currentIndex: activeBatchIndexRef.current,
        batchCount: nextBatches.length,
      });
      const changedDataset = signature !== datasetSignatureRef.current;
      datasetSignatureRef.current = signature;
      batchesRef.current = nextBatches;
      setBatchCount(nextBatches.length);
      showBatch(nextIndex, changedDataset);
      setViewportCounts({
        total: payload.total,
        returned: payload.returned,
        partial: payload.partial,
      });
      setLoadState(payload.items.length ? "ready" : "empty");
    } catch {
      setLoadState("error");
    }
  }, [showBatch]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: resolveBasemapStyle("map", configuredStyle, mapTilerApiKey),
      center: SINGAPORE,
      zoom: 12,
      attributionControl: { compact: false },
      fadeDuration: reduceMotion ? 0 : 300,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    const installCommunityLayers = () => {
      if (map.getSource(SOURCE_ID)) return;
      map.addSource(SOURCE_ID, {
        type: "geojson",
        data: toPlaceNameGeoJson([]),
      });
      map.addLayer({
        id: POINT_LAYER_ID,
        type: "circle",
        source: SOURCE_ID,
        paint: {
          "circle-radius": 2.5,
          "circle-color": "#6f442d",
          "circle-opacity": 0.82,
        },
      });
      for (const minZoom of LABEL_MIN_ZOOMS) {
        map.addLayer({
          id: `community-place-name-labels-${minZoom}`,
          type: "symbol",
          source: SOURCE_ID,
          minzoom: minZoom,
          filter: ["==", ["get", "minZoom"], minZoom],
          layout: {
            "text-field": ["get", "label"],
            "text-size": ["interpolate", ["linear"], ["zoom"], 10, 13, 16, 18],
            "text-offset": [0, 0.85],
            "text-anchor": "top",
            "text-allow-overlap": false,
            "text-padding": 8,
            "symbol-sort-key": ["get", "sortKey"],
          },
          paint: {
            "text-color": "#3d2c21",
            "text-halo-color": "rgba(246, 242, 231, 0.9)",
            "text-halo-width": 1.5,
            "text-halo-blur": 0.6,
          },
        });
      }
      updateSource(groupsRef.current);
      void loadViewport();
    };
    map.on("style.load", installCommunityLayers);
    map.on("moveend", () => {
      void loadViewport();
      const bounds = map.getBounds();
      setExploreHref(`/explore?${new URLSearchParams({
        mode: "area",
        minLatitude: String(bounds.getSouth()),
        maxLatitude: String(bounds.getNorth()),
        minLongitude: String(bounds.getWest()),
        maxLongitude: String(bounds.getEast()),
      })}`);
    });
    map.on("move", updateProjectedGroups);
    map.on("zoom", () => setMapZoom(map.getZoom()));
    map.on("move", () => {
      const center = map.getCenter();
      setSelectedPoint({ latitude: center.lat, longitude: center.lng });
    });
    map.on("error", (event) => {
      if (
        basemapModeRef.current !== "satellite" ||
        Reflect.get(event, "sourceId") !== MAPTILER_SATELLITE_SOURCE_ID
      ) {
        return;
      }
      basemapModeRef.current = "map";
      setBasemapMode("map");
      setBasemapMenuOpen(false);
      setBasemapNotice("Satellite imagery could not be reached. OneMap is still available.");
      map.setStyle(resolveBasemapStyle("map", configuredStyle, mapTilerApiKey));
    });
    for (const layerId of LABEL_LAYER_IDS) {
      map.on("click", layerId, (event: MapLayerMouseEvent) => {
        const key = event.features?.[0]?.properties?.key as string | undefined;
        const group = groupsRef.current.find((candidate) => candidate.key === key);
        if (group) showReading(group);
      });
      map.on("mouseenter", layerId, () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", layerId, () => {
        map.getCanvas().style.cursor = "";
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [configuredStyle, loadViewport, mapTilerApiKey, showReading, updateProjectedGroups, updateSource]);

  useEffect(() => {
    if (mapRef.current?.loaded()) void loadViewport();
  }, [loadViewport, retry]);

  const visibleNames = useMemo(() => groups.flatMap((group) => group.names), [groups]);
  const batchNumber = batchCount === 0 ? 0 : activeBatchIndex + 1;
  const veil = resolveBasemapVeil({
    mode: basemapMode,
    zoom: mapZoom,
    selecting: placementStage === "selecting",
  });

  const changeBasemap = (mode: BasemapMode) => {
    if (mode === "satellite" && !satelliteAvailable) return;
    const map = mapRef.current;
    if (!map || basemapModeRef.current === mode) return;
    basemapModeRef.current = mode;
    setBasemapMode(mode);
    setBasemapNotice("");
    map.setStyle(resolveBasemapStyle(mode, configuredStyle, mapTilerApiKey));
  };

  const beginPlacement = () => {
    setStatementVisible(false);
    setNamesOpen(false);
    setSelected(null);
    setPlacementStage("selecting");
  };

  const cancelPlacement = () => {
    setPlacementStage("idle");
  };

  const moveToDeviceLocation = (location: PlacementLocation) => {
    const map = mapRef.current;
    if (!map) return;
    const nextView = {
      center: [location.longitude, location.latitude] as [number, number],
      zoom: location.zoom,
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      map.jumpTo(nextView);
    } else {
      map.flyTo({ ...nextView, essential: false });
    }
  };

  const confirmPlacement = () => {
    const center = mapRef.current?.getCenter();
    setConfirmedPoint(center
      ? { latitude: center.lat, longitude: center.lng }
      : selectedPoint);
    setPlacementStage("writing");
  };

  return (
    <main className="map-artwork" data-placement-step={placementStage}>
      <div
        ref={containerRef}
        className="map-canvas"
        aria-label="Map of community names in Singapore"
        tabIndex={0}
      />

      <div
        className="basemap-veil"
        aria-hidden="true"
        data-zoom={mapZoom.toFixed(2)}
        style={{
          "--veil-alpha": veil.alpha,
          "--veil-saturation": veil.saturation,
          "--veil-contrast": veil.contrast,
        } as CSSProperties}
      />

      {useProjectedLabels && (
        <div className="projected-name-layer" aria-hidden="true">
          {projectedGroups.map((group) => (
            <button
              key={group.key}
              type="button"
              style={{ left: group.x, top: group.y }}
              onClick={() => showReading(group)}
              tabIndex={-1}
            >
              <span className="projected-point" />
              {group.names.map(({ id, name }) => (
                <span key={id}>{name}</span>
              ))}
            </button>
          ))}
        </div>
      )}

      <header className="artwork-header">
        <p className="artwork-title">Another Name</p>
        <nav>
          {satelliteAvailable && (
            <BasemapMenu
              value={basemapMode}
              onChange={changeBasemap}
              open={basemapMenuOpen}
              onOpenChange={setBasemapMenuOpen}
            />
          )}
          <button type="button" onClick={beginPlacement}>Give a place another name</button>
          <Link href={exploreHref}>Explore as text</Link>
        </nav>
      </header>

      {basemapMode === "satellite" && (
        <a
          className="maptiler-logo"
          href="https://www.maptiler.com/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="MapTiler satellite imagery"
        >
          {/* The MapTiler Free plan requires the visible provider logo. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MAPTILER_LOGO_URL} alt="MapTiler" />
        </a>
      )}

      {basemapNotice && (
        <p className="basemap-notice" role="status">{basemapNotice}</p>
      )}

      {placementStage === "selecting" && (
        <>
          <div className="placement-crosshair" aria-hidden="true"><span /></div>
          <section className="placement-selection" aria-label="Choose the place">
            <div>
              <p className="placement-kicker">Choose the place</p>
              <p>Move the map until the crosshair rests on the point you mean.</p>
              <PlacementLocationControl onLocated={moveToDeviceLocation} />
            </div>
            <div className="placement-selection-actions">
              <button type="button" onClick={cancelPlacement}>Cancel</button>
              <button type="button" onClick={confirmPlacement}>Use this place</button>
            </div>
          </section>
        </>
      )}

      {placementStage === "writing" && (
        <PlaceNamePlacement
          selectedPoint={confirmedPoint}
          onCancel={() => setPlacementStage("idle")}
          onPlaced={(item) => {
            const label: PublicPlaceNameLabel = {
              id: item.id,
              name: item.name.trim(),
              displayLatitude: item.displayLatitude,
              displayLongitude: item.displayLongitude,
              locationPrecision: item.locationPrecision,
              detailUrl: item.detailUrl,
            };
            setSelected(groupPlaceNameLabels([label])[0] ?? null);
            setPlacementStage("idle");
            void loadViewport();
          }}
        />
      )}

      {statementVisible && (
        <section className="artwork-statement" aria-label="About this artwork">
          <p>Maps tell us where places are. People tell us what they mean.</p>
          <button type="button" onClick={() => setStatementVisible(false)}>
            Enter the map
          </button>
        </section>
      )}

      {placementStage === "idle" && <div className="map-status" aria-live="polite">
        {loadState === "loading" && "Listening for names…"}
        {loadState === "empty" && "No names are held in this view yet."}
        {loadState === "error" && (
          <>
            <span>The names could not be reached.</span>
            <button type="button" onClick={() => setRetry((value) => value + 1)}>
              Try again
            </button>
          </>
        )}
      </div>}

      {placementStage === "idle" && (
        <div className="names-rail">
          <details
            className="names-in-view"
            open={namesOpen}
            onToggle={(event) => {
              const open = event.currentTarget.open;
              setNamesOpen(open);
              if (open) setSelected(null);
            }}
          >
            <summary>
              {viewportCounts.partial
                ? `${viewportCounts.returned} of ${viewportCounts.total} names in view`
                : `${viewportCounts.returned} names in view`}
            </summary>
            <div className="names-batch-panel">
              <p className="names-batch-status" aria-live="polite">
                Batch {batchNumber} of {batchCount} · {visibleNames.length} of {viewportCounts.returned} shown
              </p>
              <div className="names-batch-list" ref={batchListRef} tabIndex={0}>
                {visibleNames.map((name) => (
                  <button
                    key={name.id}
                    data-name-id={name.id}
                    type="button"
                    onClick={() => {
                      const group = groups.find((candidate) =>
                        candidate.names.some(({ id }) => id === name.id));
                      if (group) showReading(group);
                    }}
                  >
                    {name.name}
                  </button>
                ))}
              </div>
              <div className="names-batch-navigation" aria-label="Browse name batches">
                <button
                  type="button"
                  disabled={activeBatchIndex === 0}
                  onClick={() => showBatch(activeBatchIndex - 1, true)}
                >
                  Previous batch
                </button>
                <button
                  type="button"
                  disabled={activeBatchIndex >= batchCount - 1}
                  onClick={() => showBatch(activeBatchIndex + 1, true)}
                >
                  Next batch
                </button>
              </div>
            </div>
          </details>

          {!namesOpen && selected && (
            <aside className="name-reading" aria-label="Selected community names">
              <button className="reading-close" type="button" onClick={() => setSelected(null)} aria-label="Close">
                ×
              </button>
              {selected.names.length > 1 && <p className="held-here">names held here</p>}
              {selected.names.map((name) => (
                <Link key={name.id} href={name.detailUrl} className="reading-name">
                  {name.name}
                </Link>
              ))}
            </aside>
          )}
        </div>
      )}
    </main>
  );
}
