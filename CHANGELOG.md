# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2026-07-09

### Added
- Email/password authentication (NextAuth, credentials provider, bcrypt hashing).
- PDF upload with server-side text extraction (`pdf-parse`).
- AI clause extraction via the Anthropic API — risk level, summary, and page hint per clause.
- Contract dashboard: list, detail view, delete with confirmation.
- Row-level authorization on every contract route (a user can only ever see their own contracts).
- Rate limiting on login, registration, and upload endpoints.
- Landing page with SEO metadata and OpenGraph tags.
- Seed script creating a read-only demo account for reviewers.
