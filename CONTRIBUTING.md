# Contributing

## Local setup

```bash
git clone https://github.com/you/contractlens && cd contractlens
cp .env.example .env   # then fill in ANTHROPIC_API_KEY and NEXTAUTH_SECRET
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

## Branching and commits

- Branch per feature: `feat/upload-progress`, `fix/pdf-empty-text`.
- Commit style follows [Conventional Commits](https://www.conventionalcommits.org/):
  `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Keep commits small and scoped to one change.

## Before opening a PR

```bash
npm run lint
npx tsc --noEmit
```

Describe **what changed and why** in the PR body — not just what changed.
