# Architecture

Another Name is a modular Next.js monolith.

- Presentation and transport live in `src/app` and framework-specific components.
- Application services coordinate one use case without owning persistence details.
- Domain modules own place-naming, privacy, spatial, and validation rules and remain framework independent.
- Infrastructure modules implement Prisma repositories, configuration, map-provider adapters, and other external boundaries.
- MapLibre code remains in `src/components/map` so map-provider events do not leak into domain logic.

Place-name persistence follows the dependency direction `domain types and validation -> application repository contract -> Prisma adapter`. Routes and React components must depend on the application contract rather than importing Prisma directly.

F002 stores only the public `displayLatitude` and `displayLongitude`; there is no private or original-coordinate column. Spatial privacy behavior begins in F003, and user-visible map behavior begins in later features.
