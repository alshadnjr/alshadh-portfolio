# Alshadh Portfolio

Personal developer portfolio designed around **Obsidian Telemetry** (`#090B0E` matte obsidian canvas, `#B6FF3B` lime telemetry accents, `Space Grotesk` + `Inter` + `JetBrains Mono`).

## Architecture & Hosting

- **Frontend (`/`):** React 19 + Vite (`base: '/'`) configured for root Vercel deployment via [`vercel.json`](./vercel.json).
- **Daily Telemetry Sync:** [`scripts/fetch-github.mjs`](./scripts/fetch-github.mjs) generates [`public/data/github.json`](./public/data/github.json) from GitHub GraphQL/REST telemetry (keeping private repositories strictly count-only and counting only commits authored by `@alshadnjr` on public/forked repositories).
- **Automated Vercel Redeploy:** [`.github/workflows/update-github-data.yml`](./.github/workflows/update-github-data.yml) runs daily (`cron: '17 2 * * *'`), commits updated data when changed, and triggers a Vercel production redeploy via `VERCEL_DEPLOY_HOOK_URL` (and `PORTFOLIO_GH_TOKEN`). Zero tokens are shipped in client code.

## Profile README Assets

[`scripts/generate-readme-svgs.mjs`](./scripts/generate-readme-svgs.mjs) generates pure animated SVG cards (no JavaScript, iframes, or external CSS) under [`profile-readme/`](./profile-readme) for the `alshadnjr/alshadnjr` profile repository.

## Local Development

```bash
npm install
GH_TOKEN=$(gh auth token) node scripts/fetch-github.mjs
node scripts/generate-readme-svgs.mjs
npm run build
npm run dev
```
