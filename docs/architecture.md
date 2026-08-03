# Architecture

Another Name is a modular Next.js monolith.

- Presentation and transport live in `src/app` and framework-specific components.
- Application services coordinate one use case without owning persistence details.
- Domain modules own place-naming, privacy, spatial, and validation rules and remain framework independent.
- Infrastructure modules implement Prisma repositories, configuration, map-provider adapters, and other external boundaries.
- MapLibre code remains in `src/components/map` so map-provider events do not leak into domain logic.

F001 provides only the runtime and boundary skeleton. PlaceName persistence begins in F002, spatial privacy in F003, and user-visible map behavior in later features.
