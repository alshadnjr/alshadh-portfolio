# Alshadh Portfolio

Personal developer portfolio designed around **Obsidian Telemetry** (`#090B0E` matte obsidian canvas, `#B6FF3B` lime telemetry accents, `Space Grotesk` + `Inter` + `JetBrains Mono`).

## Architecture & Hosting

- **Frontend (`/`):** React 19 + Vite (`base: '/'`) configured for root Vercel deployment via [`vercel.json`](./vercel.json).
- **Daily Telemetry Sync:** [`scripts/fetch-github.mjs`](./scripts/fetch-github.mjs) generates [`public/data/github.json`](./public/data/github.json) from GitHub GraphQL/REST telemetry (keeping private repositories strictly count-only and counting only commits authored by `@alshadnjr` on public/forked repositories).
- **Automated Vercel Redeploy:** [`.github/workflows/update-github-data.yml`](./.github/workflows/update-github-data.yml) runs daily (`cron: '17 2 * * *'`), commits updated data when changed, and triggers a Vercel production redeploy via `VERCEL_DEPLOY_HOOK_URL` (and `PORTFOLIO_GH_TOKEN`). Zero tokens are shipped in client code.

## Projects

- [minimum-cost-emergency-network](https://github.com/alshadnjr/minimum-cost-emergency-network): Prim vs Kruskal Minimum Spanning Tree (MST) network modeling 1,255 Bengaluru emergency facilities with a Streamlit dashboard and Flask API.
- [bookflow](https://github.com/alshadnjr/bookflow): Full-stack appointment booking web application for small businesses, built with React, Vite, Express, and MongoDB.
- [expense-categorizer](https://github.com/alshadnjr/expense-categorizer): Full-stack web application that classifies bank transaction descriptions into spending categories using a TF-IDF + Logistic Regression model served by FastAPI, with a React (Vite) and Chart.js frontend.
- [detent-relay](https://github.com/alshadnjr/detent-relay): Tactile manual gear shifter companion app for Gemini CLI with real-time tmux synchronization (Electron, React, Framer Motion, Web Audio API).
- [bipartite-resonance](https://github.com/alshadnjr/bipartite-resonance): Graph-based music recommendation system built with Python, NetworkX, Pandas, Matplotlib, and Streamlit using weighted Jaccard similarity.
- [Feedback_engine](https://github.com/alshadnjr/Feedback_engine) (team project, my fork — Team ZE26R13): Multilingual Voice-of-Store feedback classification, safety triage, regional briefs, and emerging-issue detection for ZENITH'26 RT-05. Live demo: https://feedbackengine.perfectionists.me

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
