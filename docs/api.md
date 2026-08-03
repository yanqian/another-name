# Public place-name interfaces

All interfaces return JSON. Errors use `{ "error": { "code", "message", "issues"? } }` with deterministic `VALIDATION_ERROR`, `NOT_FOUND`, or `SERVER_ERROR` codes. Unexpected server errors never echo a request body.

- `POST /api/place-names` accepts only `name`, optional `story`, optional `memoryDate` (`YYYY-MM-DD`), `displayLatitude`, `displayLongitude`, and `locationPrecision` (`Exact` or `Approximate`). It returns `{ id, detailUrl }` with status 201.
- `GET /api/place-names?minLatitude=&maxLatitude=&minLongitude=&maxLongitude=&limit=` returns `{ items }` containing only label fields: `id`, `name`, public display coordinates, precision, and `detailUrl`.
- `GET /api/place-names/[id]` returns `{ item }` with the documented public detail fields. It does not expose `updatedAt` or persistence internals.
- `GET /api/place-names/random` returns `{ item }`, where `item` is a public detail or `null`.
- `GET /api/place-names/explore?minLatitude=&maxLatitude=&minLongitude=&maxLongitude=&limit=` returns at most 40 public detail items for bounded text exploration. Repository ordering is newest publication first with stable ID tie-breaking.
- `GET /api/place-names/[id]/nearby` returns `{ items }` containing public label fields plus `distanceMetres`, already limited and neutrally ordered by the F003 application rule.

Approximate callers must generate the public 80–150 metre offset in the browser before calling `POST`. The API contract has no field for the transient point selected before that offset.
