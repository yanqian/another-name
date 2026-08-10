# Architecture

Another Name is a modular Next.js monolith.

- Presentation and transport live in `src/app` and framework-specific components.
- Application services coordinate one use case without owning persistence details.
- Domain modules own place-naming, privacy, spatial, and validation rules and remain framework independent.
- Infrastructure modules implement Prisma repositories, configuration, map-provider adapters, and other external boundaries.
- MapLibre code remains in `src/components/map` so map-provider events do not leak into domain logic.

Place-name persistence follows the dependency direction `domain types and validation -> application repository contract -> Prisma adapter`. Routes and React components must depend on the application contract rather than importing Prisma directly.

F002 stores only the public `displayLatitude` and `displayLongitude`; there is no private or original-coordinate column. Spatial privacy behavior begins in F003, and user-visible map behavior begins in later features.

F003 keeps the transient selected point inside a browser-safe pure function and returns only a `PublicLocation`. Approximate sampling is uniform by annular area from 80–150 metres and never requires a server secret. Nearby discovery asks the repository for a public-coordinate bounding-box candidate set, then applies Haversine distance and neutral ordering in the application layer.

F004 Route Handlers parse transport details and delegate immediately to `PlaceNameApplication`. The application owns Zod validation, repository orchestration, F003 delegation, error conversion, and explicit public response projections. `place-name-composition.ts` is the only production composition root connecting those services to Prisma.

F005 keeps MapLibre inside `src/components/map`. Community labels are one GeoJSON source rendered by circle and symbol layers. Exact co-located coordinates become one multiline display group with an equal semantic name list; all other density handling uses stable spatial sort keys and MapLibre collision, never engagement data.

F006 coordinates placement from the map while keeping the privacy transformation in a pure browser-safe helper. The transient crosshair centre is passed to `buildPlaceNamePayload`; Approximate replaces it with the generated public point before JSON serialization, while Exact retains the confirmed public point. The server remains the authoritative validator and publisher.

F007 renders stable place pages as Server Components calling the existing application composition root, avoiding a redundant loopback HTTP request. The reading view accepts only public detail/nearby contracts; its compact MapLibre context receives only the stored public point. Sharing remains a user-initiated client island with native-share capability detection and clipboard fallback.

F008 keeps text exploration bounded and non-ranking. A thin Explore handler projects full public details from existing viewport reads; Newest uses a bounded world window, current-area uses public MapLibre bounds, and Random retains its independent neutral read. About is a static semantic page with no data dependency.

F009 adds no product behavior. It treats Chromium, the deterministic map style, the local database, and the loopback Next.js server as a release-verification boundary. Root recovery installs the pinned browser, runs Playwright serially, preserves only failure artifacts, and then performs the independent production health smoke check.

F011 keeps OneMap provider details in `src/components/map/map-style.ts`. The default project-owned MapLibre style declares the official Grey raster source, Singapore bounds, zoom contract, and required attribution. Map components resolve `onemap-grey`, deterministic `test`, or a complete custom style URL through that adapter, then install community GeoJSON layers after the base style so personal names remain visually and structurally above official geography. Because the project-owned raster style has no glyph source, F013 selects the existing projected community-label overlay at initialization for OneMap and `test`; complete custom styles retain native MapLibre labels. Live styles remain configured while MapLibre loads or retries their resources and are never replaced because aggregate style loading exceeds a fixed deadline. Token-authenticated OneMap Search and reverse geocoding are not part of this raster boundary.

F012 separates the application database from the verification database. `APP_DATA_PROFILE` controls only whether `scripts/recover-application-database.sh` loads fictional records into `DATABASE_URL`: `demo` does and `real` does not. Root recovery always prepares `TEST_DATABASE_URL` separately and points Vitest plus Playwright at it, so complete verification cannot insert fixtures into the owner's real artwork database. Profile switches never delete or migrate content between databases.

F014 keeps device positioning inside the browser and the existing map-selection boundary. `PlaceNameMap` requests one position only after the visitor activates **Locate me**, validates that the result is finite, sufficiently accurate, and inside OneMap's Singapore extent, then moves the existing centre-crosshair map. Acquisition alone performs no request and writes no record. Only the map centre later confirmed through **Use this place** enters the existing Exact/Approximate placement boundary; Approximate still discards the selected point before transport.

F015 adds the current MapTiler `satellite-v2` raster source through the existing `map-style.ts` adapter without replacing MapLibre or changing compact context maps. OneMap remains the initial style. A configured, browser-visible `NEXT_PUBLIC_MAPTILER_KEY` enables a session-local Map/Satellite choice; F016 removes the two first-level actions, and F017 renders the secondary choice as a project-owned accessible menu anchored below the current value with header-matched styling. Absent keys and custom primary styles keep the previous map-only behavior. Style changes preserve the camera and reinstall community layers through the existing `style.load` boundary. Only an error attributed to the MapTiler satellite source returns the full map to OneMap, closes the menu, and synchronizes its trigger, so F013's prohibition on timeout-driven live-style replacement remains intact. Satellite paint reduces saturation, contrast, brightness, and opacity before projected community names render above it. The TileJSON attribution plus a visible MapTiler logo satisfy the provider boundary; the key remains an origin-restricted public credential, never a server secret.
