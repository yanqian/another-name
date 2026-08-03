# Art prototype release evaluation

## Visual conclusion

The prototype keeps the map as the dominant surface and community names as its first visual layer. The warm neutral paper palette, serif names, small location points, restrained controls, generous empty space, and quiet reading pages support the public-art premise. Official geography remains useful when a configured attributed style is available; the deterministic test style intentionally removes geography only for repeatable verification. The interface avoids cards, scores, rankings, likes, trends, creator profiles, and reward language.

Desktop and 390×844 mobile inspection confirm that the statement, direct map names, centre-crosshair placement, irreversible preview, detail reading, nearby peers, Explore modes, and About statement remain legible without horizontal overflow. Dense fallback labels use deterministic collision and edge avoidance. Reduced-motion mode removes nonessential transition duration.

## Accessibility surface

- The map has a focusable semantic label and an Explore text alternative.
- Placement uses native labels, fieldset/legend, radios, required input, alert errors, guarded submission, and keyboard-operable actions.
- Detail and exploration use ordered heading structure, landmarks, lists, stable links, live status announcements, visible focus rules, quiet empty/error states, and clipboard status.
- Playwright verifies keyboard focus reachability, validation, loading, empty, not-found, server-error retry, mobile overflow, reduced-motion execution, and computed foreground/background contrast for essential small text on the map, Explore, and detail surfaces.
- The tested application text meets the WCAG 2.x normal-text ratio of at least 4.5:1 after browser-computed translucent backgrounds are composited through their ancestor layers. This is practical prototype verification, not a complete WCAG conformance claim; public launch still requires assistive-technology testing and a separate legibility review of official geography in the chosen production map style.

## Privacy and sharing

Approximate location transformation occurs once in the browser. Browser tests inspect the outgoing JSON and prove that it contains only the shifted public coordinate, 80–150 metres from the transient selection. Exact points remain public as confirmed. The database has no original-coordinate field.

Sharing uses Web Share when available and otherwise copies the current URL. Local URLs work only for people able to reach that running host. No public deployment or durable global share address is included.

## Public-launch exclusions

The accepted MVP does not provide authentication, creator identity, moderation, reporting, harassment response, rate limiting, spam prevention, media safety, analytics consent, production secrets, backups, monitoring, editing/deletion, legal policy, custom tile hosting, or a public deployment. A production map provider must be selected and its attribution, terms, quotas, privacy behavior, and failure modes verified before traffic is invited.

## Release command

Run `./init.sh`. Acceptance requires Harness checks, dependency and database recovery, migrations and repeatable seeds, lint, type checking, all Vitest suites, production build, Playwright Chromium journeys, and the real `/api/health` smoke request to pass. Browser failures retain traces/screenshots in `test-results/`; the directory is intentionally not committed.
