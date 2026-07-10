# ContractLens

> Upload a contract PDF, get back the clauses worth a second look — with a plain-English risk level and a page reference.

**Live demo →** _add your deployed Vercel URL here_

[![CI](https://github.com/you/contractlens/actions/workflows/ci.yml/badge.svg)](https://github.com/you/contractlens/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io)
[![Groq](https://img.shields.io/badge/Groq-Llama%203.3%2070B-orange)](https://groq.com)

## What it does

Legal and ops teams get contracts to review all the time and rarely have hours to read every page. ContractLens reads the PDF for you, pulls out every clause that actually matters — liability, termination, indemnification, non-competes, and more — and scores each one **high / medium / low risk** in plain English, with a page reference back to the source.

## Features

- Email/password auth with hashed passwords and rate-limited login
- Upload any contract PDF, get clause-level analysis in under a minute
- Every clause scored high / medium / low risk with a plain-English reason
- Row-level authorization — you only ever see your own contracts
- Delete with confirmation; live analyzing / complete / error states
- SEO-ready landing page with OpenGraph tags

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| **Framework** | [Next.js 14](https://nextjs.org) (App Router) | SSR, file-based routing, and API routes in one repo — no separate backend to deploy |
| **Language** | [TypeScript](https://www.typescriptlang.org) (`strict` mode, zero `any`) | Compile-time safety across the client, server, and database layers |
| **Styling** | [Tailwind CSS](https://tailwindcss.com) | Utility-first, design-token driven — see `tailwind.config.ts` for the full spacing/color/radius scale |
| **Database** | [SQLite](https://sqlite.org) (dev) → [PostgreSQL](https://www.postgresql.org) (prod via Neon/Supabase) | Zero-setup locally; swap one line in `schema.prisma` for a production-grade Postgres instance |
| **ORM** | [Prisma](https://www.prisma.io) | Typed queries, migrations committed to git, single source of truth for the schema |
| **Auth** | [NextAuth.js](https://next-auth.js.org) (Credentials provider, JWT sessions) | Session rotation, `httpOnly` cookies, no hand-rolled crypto |
| **Password hashing** | [bcryptjs](https://github.com/dcodeIO/bcrypt.js) (cost 12) | Industry-standard adaptive hashing, never plaintext |
| **Validation** | [Zod](https://zod.dev) | One schema shared by forms, API routes, *and* the AI response — nothing untyped ever reaches the database |
| **AI / LLM** | [Groq API](https://groq.com) running **Llama 3.3 70B** in JSON mode | Free tier, very low latency inference, structured-output mode for reliable JSON |
| **PDF parsing** | [pdf-parse](https://www.npmjs.com/package/pdf-parse) | Server-side text extraction, capped to a safe token budget before hitting the model |
| **CI/CD** | [GitHub Actions](https://github.com/features/actions) | Lint + typecheck + build gated on every push (`.github/workflows/ci.yml`) |
| **Hosting** | [Vercel](https://vercel.com) | Zero-config Next.js deploys, preview URLs per PR |

### Advanced / production-grade touches

- **Schema-first, portable data model** — risk level and contract status are plain `String` columns (not Prisma `enum`s) validated in application code via Zod, so the exact same schema runs unmodified on SQLite locally and Postgres in production.
- **AI output never trusted blindly** — the LLM is constrained to strict JSON via a system prompt *and* Groq's native JSON mode, then re-validated against `ClauseExtractionSchema` before a single row is written. A malformed or hallucinated response is rejected, not silently stored.
- **Row-level authorization everywhere** — every contract route checks `contract.userId === session.user.id` and returns an identical 404 for "not found" and "not yours," so a guessed ID can never confirm another user's data exists.
- **Atomic writes** — clause inserts and the contract's status flip to `COMPLETE` happen inside a single Prisma `$transaction`; a failed analysis never leaves a partially-written contract behind.
- **Rate limiting** on login, registration, and upload endpoints (token-bucket style, swappable for Redis/Upstash in a multi-instance deploy — see `docs/architecture.md`).
- **Type-safe end to end** — the same Zod schemas validate the browser form, the API boundary, and the AI response, so client and server can never disagree about what "valid" means.

## Quick start

```bash
git clone https://github.com/you/contractlens && cd contractlens
cp .env.example .env        # then fill in GROQ_API_KEY and NEXTAUTH_SECRET
npm install
npm run db:migrate           # creates prisma/dev.db and applies the schema
npm run db:seed              # creates the demo account below
npm run dev                  # http://localhost:3000
```

Generate a `NEXTAUTH_SECRET` with `openssl rand -base64 32`. Get a free `GROQ_API_KEY` at [console.groq.com/keys](https://console.groq.com/keys) — no credit card required.

### Demo credentials

```
demo@demo.com / demo1234
```

## Environment variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | `file:./dev.db` locally; a Postgres connection string in production |
| `NEXTAUTH_SECRET` | Random string used to sign session JWTs |
| `NEXTAUTH_URL` | Full URL of the app (`http://localhost:3000` locally) |
| `GROQ_API_KEY` | Your free Groq API key, used for clause extraction |

## Architecture

`User → Contract → Clause`, NextAuth credentials + JWT sessions, PDF text extraction with `pdf-parse`, clause extraction via the Groq API validated with Zod before it ever touches the database. Full write-up, data model diagram, and trade-offs: [`docs/architecture.md`](docs/architecture.md).

## Testing

This build doesn't ship automated tests yet — see [Roadmap](#roadmap). To verify manually:

```bash
npm run build   # confirms the production build and TypeScript strict-mode pass
```

Manual checklist: sign up → upload a real contract PDF → confirm clauses appear with sensible risk levels → delete the contract → confirm it's gone.

## Roadmap

- [x] Auth, upload, AI clause extraction, dashboard
- [ ] Playwright e2e test of the upload → analyze → view flow
- [ ] Background job queue for analysis instead of a blocking request
- [ ] CSV export of a contract's clause list
- [ ] Team accounts / shared contract libraries

## Screenshots

_Add screenshots of your running app here after `npm run dev` — dashboard, upload flow, and a completed analysis are the three worth capturing._

## Deployment (Vercel)

1. Push this repo to GitHub, then **Import Project** at vercel.com.
2. Provision a free Postgres instance (Neon or Supabase) and copy its connection string.
3. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
4. Add all four environment variables from the table above under **Settings → Environment Variables** (use the Postgres URL for `DATABASE_URL`, and your production domain for `NEXTAUTH_URL`).
5. Run `npx prisma migrate deploy` against the production database once.
6. Every push to `main` auto-deploys; every PR gets a preview URL.

## License

MIT — see [LICENSE](LICENSE).

---

Built for the Digital Heroes Full Stack Developer trial task.
