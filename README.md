# RED STRING THEORY

**Some strangers were always meant to meet.**

A working, editorial discovery MVP—not a social feed. Built with Next.js 15, React, TypeScript, Tailwind, Framer Motion, Lucide, Zustand, and FastAPI. It runs without any external account, API key, map service, or database. The attached visual reference informed the restrained red/cream palette, serif typography, and intimate writing tone.

## Start here — no credentials

Requires Node 20.9+ (Node 22 recommended), Python 3.11+, and npm.

```sh
npm ci
python -m venv .venv
source .venv/bin/activate                  # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
```

In terminal one:

```sh
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1 --no-access-log --log-level warning
```

In terminal two, from the project root:

```sh
npm run dev
```

Open **http://localhost:3000**. Start with **Discover Your Connections**, attest that you are 18+, answer six short questions, choose contrasting thoughts and resonant quotes, and enter your Threadboard. Alternatively, `/auth` creates a clearly labeled local demo profile without pretending to register a remote account.

The optional shared letterbox persists to `backend/data/letterbox.sqlite`; mount that file’s directory as durable storage on deployment. `LETTERBOX_DB` can override its path. Delete the file only when intentionally resetting all shared participants and letters. Anonymous letterbox tokens are kept in the originating browser and excluded from exports.

The frontend alone also works: if Python is unavailable, discovery falls back to browser vectors, letter feedback to local suggestions, and mysteries can use an explicitly labeled local companion. Real two-person rooms and optional external services require FastAPI.

### Production build

```sh
npm run build
npm run start
```

Both servers bind to `0.0.0.0`. Browser requests use same-origin `/service/*` and `/realtime/*`; the Next server proxies to `BACKEND_URL`. No browser code calls localhost for backend services. For a containerized demo: `docker compose up --build`. Keep the backend private behind the web proxy.

## Deploy the frontend to Vercel

1. Push this folder's contents (the files inside `red-string-theory/`, not the enclosing ZIP folder) to the root of your GitHub repository.
2. In Vercel, import that repository. Set **Framework Preset** to **Next.js**, **Root Directory** to `./`, and leave the build command as `npm run build`. The included `vercel.json` also declares the install/build settings.
3. Use Node.js 20.x or newer in Project Settings.
4. Deploy. The frontend works in its local/demo mode without environment variables; Supabase and AI integrations are optional.

**Important backend limitation:** Vercel deploys the Next.js frontend, not this project's FastAPI server or persistent WebSocket rooms. Without a separately hosted backend, shared letterbox, cloud backup, AI server endpoints, and two-player live rooms will report that the service is unavailable; the app's documented browser/local fallbacks remain available. To enable those features, host `backend/` on a persistent Python service that supports WebSockets, then add `BACKEND_URL` in Vercel Project Settings (your backend's HTTPS origin, with no trailing slash) and redeploy. Do not set it to `localhost` or `127.0.0.1` on Vercel. Use persistent storage for SQLite and one FastAPI worker unless room state is moved to shared storage/pubsub.

## Working experiences

| Route | Working interaction |
|---|---|
| `/` | Skippable thread-drawing intro, editorial knot illustration, connected feature navigation |
| `/onboarding` | Adult attestation, six questions, contrasts, multiple quote sets, skip and select, generated signature |
| `/auth`, `/auth/callback` | Local anonymous entry; genuine Supabase email-link sign-in appears only when configured |
| `/signature` | Personalized interests, curiosity and connection style, quotes and earned badges |
| `/threadboard` | Five finite sections; save, interpret, refresh and follow thoughts, connections and unfinished experiences |
| `/paths-crossed` | Add/delete private events; explicit local comparison consent; timeline, schematic map, evidence-based overlaps |
| `/letters` | Ranked editorial envelopes, opening animation, composition, suggestions, local outbox, one reply, close/block/report, plus explicit opt-in real server exchange |
| `/map-game` | Actual two-player WebSocket rooms, distinct private clues, shared marks, clue exchange, drag/tap placement and joint completion; local companion fallback |
| `/coincidence` | Server semantic ranking, offline vectors, finite results, category filters, explanations, saved echoes, fictional profile examples, fictional stories |
| `/thread-map` | SVG network, curved threads, pan/zoom, accessible node list, node inspection and progressive expansion |
| `/daily` | One stable daily thought, reveal/save, optional in-app preference; no streaks or urgency |
| `/archive` | Six private collections and an unsent thoughts room with save/delete |
| `/reflection` | Rolling seven-day activity reflection, optional generation, private journaling |
| `/profile` | Handle/answers, regenerated signature, privacy toggles, export, complete local deletion, optional manual cloud backup |
| `/notifications` | Mark read, category controls and complete opt-out |
| `/moderation` | Reports, blocked sender management, private moderation preview and clear safety limits |
| `/shared-thought` | Alternate entry to semantic thought exploration |

## Honest demo boundaries

- **No invented live people.** All five sample profiles and eight sample letters are fictional/editorial. No exact distance or real encounter is asserted.
- **Private letters and real exchange are separate.** The main composer saves only to the local outbox. Below it, an explicitly opt-in **shared anonymous letterbox** supports real cross-browser delivery and one reply through FastAPI/SQLite, without external keys. It never seeds users or invents a recipient: unmatched letters remain pending. Received letters require an explicitly shared theme. Closing, blocking, server reports, consent records, and account erasure are implemented. Continued open messaging and identity reveal are not enabled. Shared text is stored unencrypted on this demo server; do not submit sensitive information.
- **Matches are evidence, not destiny.** Exact normalized place + year gives “confirmed shared fields,” not proof of co-presence. Same place, different years is inferred similarity. The map is a non-geographic schematic, not Mapbox/GPS.
- **Offline matching is limited.** Deterministic 220-dimensional concept/synonym vectors and cosine ranking provide an inspectable fallback—not a trained sentence-embedding model. Scores are similarities, never compatibility probabilities.
- **Rooms are genuinely real-time**, but use invite codes rather than automated stranger matchmaking. Anonymous room tokens authorize one half. The code is not an identity reveal. The local companion is always labeled a demo.
- **Reveals remain requests.** No seeded person can consent. No identity is unlocked on a timer or after a unilateral click.
- **Local storage is not encrypted.** Do not enter sensitive information on shared devices. Sample-letter reports are local; shared-letter reports are recorded on the server. Neither is dispatched to a staffed human team. There is no push/email notification scheduler.

## Optional external integrations

Copy `.env.example` to `.env.local`. Next loads this file automatically; start Python with `uvicorn app.main:app --env-file ../.env.local ...` from `backend/` (the standard uvicorn dependency includes dotenv). Restart/rebuild Next after changing public variables or `BACKEND_URL`.

### Supabase Auth, PostgreSQL, and private storage

1. Create your own Supabase project. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The anon key is intentionally public; it is not the service-role key.
2. Apply `database/migrations/001_initial.sql` with Supabase SQL Editor. This creates private state, normalized domain tables, RLS policies, vector storage, and a private path-restricted Storage bucket.
3. Add `http://localhost:3000/auth/callback` and your deployed callback URL to Supabase Auth's redirect allowlist. Use the implicit email-link flow. This MVP holds verified session tokens in sessionStorage; expired sessions require another sign-in link.
4. Sign in at `/auth`. In `/profile`, explicitly consent and choose **Back up now**. Nothing uploads automatically. Restore, erase backup, and sign-out are working API-backed actions. Backups are encrypted in transit, not end-to-end encrypted.
5. Set the **server-only** `SUPABASE_SERVICE_ROLE_KEY` only if you need authenticated, user-confirmed cloud account deletion. The backend validates the user's token before invoking admin deletion. Local profile deletion is separate and requires `DELETE`.

The normalized PostgreSQL letter/discovery tables are designed for migrating the included single-host SQLite exchange to a scaled service. They are deny-by-default; no cross-user RLS reads are implicitly enabled. No attachments are uploaded by the current UI; private storage policies are supplied for future opt-in attachments.

### Trained embeddings, generation, and pgvector

Set `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`, and `AI_EMBEDDING_MODEL` in the **Python environment only**. These support an OpenAI-compatible provider. Keys never use `NEXT_PUBLIC_` and never enter the browser bundle.

- `/service/ai/discover` uses trained embeddings if configured and available, otherwise deterministic vectors. Displayed method labels explain which path was used.
- Signature interpretations, letter-writing suggestions, fictional meeting stories, puzzle narratives, and optional reflections can use the generation service. The service also supports theme and recommendation tasks. Provider errors/timeouts return disclosed templates. The generator never sends a letter or modifies one automatically.
- In-memory generation cache: 128 entries, 15-minute TTL. Content is not logged. Disable/replace this cache if processing especially sensitive material.
- Optional `DATABASE_URL`: with the migration applied, run `cd backend && python seed_vectors.py` to embed and upsert the supplied editorial corpus. The matching service queries pgvector when matching model vectors exist, otherwise falls back to the finite in-memory corpus. Never compare different model spaces. The shipped seed is `demo-220`; provider-backed ingestion must use the corresponding `provider:<model>` label and dimensions.
- Frontend seed: `lib/seed.ts`. Regenerate the backend corpus with `npm run seed:corpus`. No real user data is included in seeds.

Configuring an external provider means text submitted for generation/matching is sent to it. Review its retention policy and disclose this before inviting real users.

## Architecture

```text
app/                         App Router feature pages
components/                  thread visuals, accessible modal, cards and controls
lib/ai.ts                    deterministic client fallback and signature logic
lib/store.ts                 persisted local profile/discoveries/letters
lib/private-store.ts         replies, reports, blocks, preferences, dated activity
lib/client-ai.ts             same-origin, timed server AI calls
backend/app/main.py          validated REST, moderation and rate limiting
backend/app/rooms.py         private clues, authorization tokens and WebSockets
backend/app/ai.py            server-only provider adapter, cache and fallback
backend/app/cloud.py         verified Supabase state adapter
backend/app/letterbox.py     real opt-in anonymous exchange, SQLite MVP persistence
backend/app/vector_store.py  editorial-only pgvector adapter
backend/data/corpus.json     generated, explicitly editorial artifact corpus
database/migrations/        Supabase schema, indexes, RLS and storage policies
docs/                        API reference and manual test plan
```

## Safety, accessibility, and deployment limits

Private-by-default settings, explicit comparison/sharing consent, controlled reveals, one-reply local and transactional server enforcement, reporting/blocking, input limits, content checks, reduced-motion support, keyboard quote selection, focus-trapped dialogs, alternative map navigation, and complete local export/deletion are implemented. No popularity metrics, infinite feed, streak penalty, fake urgency, or manufactured replies.

HTTP API mutations: 60 requests/minute per backend client address; WebSocket: 20 messages/10 seconds. Frontend letter saves: 3/minute. The in-process limiter is a demo safeguard, not distributed abuse prevention. Behind a proxy it can become a shared global limit; configure a trusted reverse proxy and Redis-based user/IP limits before a public launch. Never trust arbitrary forwarded headers.

**Before public multi-user deployment:** independently review RLS/security, test Supabase end to end with your project, audit and harden the basic letter moderation/assignment service, add a verified-age policy and staffed reporting, implement durable consent workflows, refresh/revoke auth sessions, add Redis-backed rate limits/room state, CSRF/CSP policy appropriate to your host, monitoring and backups. Rooms expire after two inactive hours, are cleaned during create/join, and are lost on restart. Run **one** FastAPI worker unless you replace room state/pubsub. In a serverless deployment use a persistent WebSocket backend; do not deploy rooms as short-lived functions.

This is a functional, no-key MVP with real collaborative rooms—not a claim that an unstaffed local demo is ready to operate as a public stranger network.

## Tests

```sh
npm run typecheck
npm test
npm run test:api
npm run build
npm audit --omit=dev
```

Ten API tests cover validation, moderation, finite semantic ranking, reproducible embeddings, two private room halves, shared completion, invalid-token rejection, cloud authorization, AI fallbacks, actual letter matching/replies, consent, and deletion. Domain checks cover signatures, saving/deduplication, the single-reply rule, and deletion of private drafts. Browser-tested: onboarding to signature, letter opening, backend discovery, and two separate tabs solving the same live room. See `docs/TESTING.md` for the full manual checklist.

No third-party credentials were supplied, so external Supabase/provider/database execution is not claimed as tested. The schema and adapters are included for configuration.
