# API reference

Interactive OpenAPI: `http://localhost:8000/docs`. Machine schema: `/openapi.json`.
Browser REST prefix: `/service`; WebSocket prefix: `/realtime`.

| Method | Backend route | Input / behavior |
|---|---|---|
| GET | `/health` | Current mode and service availability |
| POST | `/rooms` | `{ "difficulty": "gentle" | "curious" | "twisting" }` → `{token, room}`; host receives private half A |
| POST | `/rooms/{code}/join` | Claims half B once. 404 absent/expired; 409 already full |
| WS | `/ws/rooms/{code}?token=...` | Token authorizes precisely one room/half. Origin must be allowed |
| POST | `/ai/discover` | `{query: string(8..1000), kind: "all" | "thought" | "letter"}` → finite ranked editorial results + method |
| POST | `/ai/generate` | `{task, payload}` → `{text, mode, generated: true}`. Tasks: signature, reflection, letter-improvement, themes, story, puzzle, explanation, recommendation |
| POST | `/moderate` | `{text}` → `{allowed, reason, mode:"basic-rules", human_review:false}` |
| GET | `/cloud/state` | Bearer user token; validated against Supabase Auth; returns only own RLS-filtered state |
| POST | `/cloud/state` | Bearer token + `{state:object}` (250 KB max); user-scoped upsert |
| DELETE | `/cloud/state` | Bearer token; delete own cloud snapshot only |
| POST | `/cloud/account/delete` | Bearer token + `{confirmation:"DELETE ACCOUNT"}`; server-only admin key required |

## Room protocol

Only the opaque token returned by create/join authorizes a socket. Do not log it, include it in share links, or persist it in a public database. Room codes are invites, not authentication tokens. A code claims the unoccupied half; keep it private to the intended partner.

Client messages:

```json
{"type":"place","cell":17}
{"type":"message","text":"My clue says the fourth row."}
```

Cell: integer 0..35, row-major on 6×6 board. Each player must choose the server-validated target. Server broadcasts a **per-recipient** view containing only that player's clue, own/other marks, connection count, bounded chat, story and solved status. It never transmits the other private clue or coordinate solution. Shared chat and marks are visible by design. After completion, both players must send `{"type":"continue","consent":true}` before additional chat is accepted. Invalid inputs produce `{error:"..."}`. Invalid origin/token closes with code 1008. Messages are capped at 2 KB and 20/10 seconds. In-room chat applies the basic content/contact filter. There is no unsolicited matchmaking.

## Security and failure semantics

- Pydantic rejects unsupported tasks, lengths and difficulty values with 422.
- HTTP mutation limiter: 60/minute per backend peer; returns 429 + Retry-After. Single-process by design.
- Raw request-length guard is defense in depth; enforce streaming request caps and websocket frame limits at the production reverse proxy as well.
- AI generation and embedding calls have finite timeouts; fallback responses identify their mode.
- No LLM invents real profile matches, exact locations, co-presence, reply events, or mutual consent.
- Cloud calls require an actual Supabase JWT. Service-role keys are used only for explicitly confirmed account deletion, never browser requests or general state access.
- The main letter composer and sample reports are local. Explicitly opted-in shared letterboxes use the real endpoints below; pending delivery is never faked.

## Optional real anonymous letterbox (no external keys)

Prefix `/letterbox` on FastAPI, `/service/letterbox` in the browser.

- `POST /enable`: `{adult_attested:true, consent:true, themes:["connection"]}` creates an opted-in participant and returns a secret bearer token. No people are seeded.
- `GET /`: authenticated finite inbox/outbox (50 most recent), no peer identity/token fields.
- `POST /`: `{title,body,theme}` checks moderation and per-author limits, stores a real letter, and assigns a different opted-in reader with a shared theme if one exists. Otherwise delivery is pending.
- `POST /{id}/reply`: `{text}`; only assigned recipient, exactly once, transactional 409 on duplication.
- `POST /{id}/continue`: `{consent:boolean}` records each participant's independent continuation choice. No identity or further messaging is unlocked by this MVP.
- `POST /{id}/close`, `/block`: close a thread or block its peer. Blocked pairs cannot receive new assignments.
- `POST /{id}/report`: `{reason}` records an unreviewed report, explicitly not a promise of human review.
- `POST /preferences`: `{allow_receiving:boolean}` pauses future assignments. Existing letters remain accessible.
- `DELETE /account`: deletes the authenticated participant, their sent letters, received-letter replies, reports and blocks; closes orphaned threads.

All routes after enable require `Authorization: Bearer <letterbox token>`. The token is stored hashed on the server. Storage is SQLite for a single-host MVP and is not encrypted at rest. A valid token is checked against each letter's author/recipient relationship. UI opt-in and age attestation are mandatory; verified identity/age are not asserted.
