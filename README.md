<div align="center">

# ContractLens

**Upload a contract PDF. Get back the clauses worth a second look — with a plain-English risk level and a page reference.**

[![CI](https://github.com/you/contractlens/actions/workflows/ci.yml/badge.svg)](https://github.com/you/contractlens/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org)

**[Live demo →](https://your-app.vercel.app)** &nbsp;·&nbsp; Demo login: `demo@demo.com` / `demo1234`

</div>

<br>

![ContractLens landing page](docs/screenshots/hero.png)

## What it does

Legal and ops teams get contracts to review all the time and rarely have hours to read every page. ContractLens reads the PDF for you, pulls out every clause that actually matters — liability, termination, indemnification, non-competes, and more — and scores each one **high / medium / low risk** in plain English, with a page reference back to the source.

## Features

- 🔐 Email/password auth with hashed passwords and rate-limited login
- 📄 Upload any contract PDF, get clause-level analysis in under a minute
- 🚩 Every clause scored high / medium / low risk with a plain-English reason
- 🔒 Row-level authorization — you only ever see your own contracts
- 🗑️ Delete with confirmation; live analyzing / complete / error states
- 🔍 SEO-ready landing page with OpenGraph tags

## Screenshots

| Dashboard | Clause analysis |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Contract detail](docs/screenshots/contract-detail.png) |

## Tech stack

Next.js (App Router) · TypeScript (strict) · Prisma + SQLite/Postgres · Tailwind CSS · NextAuth · Groq API (Llama 3.3 70B) · Zod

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

`User → Contract → Clause`, NextAuth credentials + JWT sessions, PDF text extraction with `pdf-parse`, clause extraction via the Groq API validated with zod before it ever touches the database. Full write-up, trade-offs, and diagrams: [`docs/architecture.md`](docs/architecture.md).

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

<sub>Built for the Digital Heroes Full Stack Developer trial task.</sub>
