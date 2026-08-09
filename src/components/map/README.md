# Map Components

MapLibre-specific client components live here. Keep provider-specific rendering and event handling outside domain and application services.

`map-style.ts` owns the OneMap Grey raster contract and required provider attribution. Both map components resolve the default, deterministic test style, and complete custom style overrides through this boundary before adding community artwork layers.
