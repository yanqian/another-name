# Map Components

MapLibre-specific client components live here. Keep provider-specific rendering and event handling outside domain and application services.

`map-style.ts` owns the OneMap Grey raster contract, optional MapTiler Satellite raster contract, test sentinel, provider attribution, and subdued imagery paint. The full artwork map can switch between OneMap and Satellite without moving the camera, then reinstalls community layers after each style load. Compact context maps continue to use the configured primary style. Missing MapTiler configuration and source-specific satellite failures retain or restore OneMap.
