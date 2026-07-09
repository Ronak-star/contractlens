# Architecture

## Data model

```
User (1) ──< (many) Contract (1) ──< (many) Clause
```

- `User` — email/password account. Password stored as a bcrypt hash (cost 12), never plaintext.
- `Contract` — one uploaded PDF. Tracks `status` (`PENDING → ANALYZING → COMPLETE | ERROR`) so the UI can show a live state without polling a job queue.
- `Clause` — one extracted clause belonging to a contract: `title`, `riskLevel` (`HIGH | MEDIUM | LOW`), `summary`, optional `pageHint`.

Risk level and status are plain `String` columns validated by a zod schema in `src/types/index.ts`, rather than Prisma `enum`s — this keeps the schema portable between SQLite (local dev) and Postgres (production) without touching the migration.

## Auth and authorization

- NextAuth with the Credentials provider and JWT sessions (no server-side session store needed).
- `src/middleware.ts` blocks `/dashboard/*` server-side before any page code runs.
- Every API route re-checks `getServerSession` itself — middleware is a first line of defense, not the only one.
- Row-level checks: `GET /api/contracts/[id]` and `DELETE /api/contracts/[id]` both verify `contract.userId === session.user.id` and return a generic 404 either way, so a guessed contract ID never confirms it belongs to someone else.

## Upload → analysis pipeline

1. `POST /api/contracts` receives the PDF as `multipart/form-data`.
2. A `Contract` row is created immediately with `status: ANALYZING` so the dashboard shows progress right away.
3. `src/lib/pdf.ts` extracts raw text server-side with `pdf-parse` (capped at ~60k characters to stay inside a safe model context budget).
4. `src/lib/ai.ts` sends that text to the Groq API (Llama 3.3 70B, JSON mode) with a system prompt constraining the model to a strict JSON shape, then validates the response with zod (`ClauseExtractionSchema`) before anything touches the database — a malformed or hallucinated response is rejected rather than silently stored.
5. On success, clauses are bulk-inserted and the contract flips to `COMPLETE` in a single `$transaction` (partial writes never happen). On failure, `status: ERROR` is stored with a user-facing `errorMessage`.

## Trade-offs

- **SQLite by default.** Fastest possible local setup (zero external services), matching the trial brief's "SQLite for simple apps" guidance. Production deploys on Vercel need a real Postgres instance (Neon/Supabase) since serverless functions don't persist a local file between invocations — see the README's deployment section.
- **In-memory rate limiter.** Fine for a single dev/demo instance; a multi-instance production deploy should swap `src/lib/rateLimit.ts` for a Redis-backed limiter (e.g. Upstash) so limits are shared across function invocations.
- **Synchronous analysis request.** The upload request stays open until the AI call returns (usually well under a minute for a typical contract). For very large documents or high traffic, this should move to a background job queue with webhook/polling status updates instead of blocking the HTTP request.
