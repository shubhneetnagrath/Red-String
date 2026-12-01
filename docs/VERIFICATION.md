# Verification record

Completed against the final project on 1 December 2026.

## Automated results

- `npm run typecheck` — passed, strict TypeScript.
- `npm test` — passed domain assertions: deterministic 220-dimensional embeddings, self-similarity, moderation, answer-driven signature, thought deduplication, one-reply constraint, and complete local deletion.
- `npm run test:api` — **10 passed**. Covers REST validation, finite editorial matching, private room halves and shared completion, invalid socket token rejection, cloud guard, generator fallback, actual anonymous letter assignment/replies, one-reply enforcement, continuation consent and deletion, and receiving preferences. One upstream Starlette test-client deprecation warning; no failing tests.
- `npm run build` — passed production compilation, type validation, and static page generation.
- `npm audit --omit=dev` — **0 vulnerabilities**.

## Real-browser checks

- Landing: thread intro, skip/automatic transition, editorial illustration and main navigation render.
- Onboarding: adult gate, all six questions, all three contrasts, quote selection and signature navigation.
- Letters: ranked envelopes, paper reading view, modal overlay above navigation and Escape close. Shared-letterbox consent gate renders and is disabled before opt-in.
- Coincidence Engine: same-origin backend search returned `deterministic-concept-vectors` results in the UI.
- Paths Crossed: fictional example timeline, explicit comparison consent, matching and evidence labels rendered.
- Multiplayer: two browser tabs joined one actual WebSocket room; A received only a row clue, B only a column clue. Both placed at row 6 / column 5; completion appeared only after both correct choices.
- Responsive: 1280px desktop, 726px narrow desktop, and 400×727 device-emulated viewport. Cards stacked, text wrapped, and mobile drawer opened correctly.

## Not claimed as externally verified

No Supabase, PostgreSQL, or model-provider credentials were supplied. Their adapters/schema are included but require configured staging verification. Dockerfiles/Compose are included; Docker deployment was not executed in this workspace. A staffed moderation operation, verified-age service, distributed infrastructure and live identity reveal are not provided by this demo.
