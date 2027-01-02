# Alshadh Portfolio

My personal portfolio, designed around moving silk. The cloth on the opening screen ripples under a mouse or a finger, and visitors can dye it in five palettes.

**Live site:** https://alshadh-portfolio.vercel.app

## What's inside

- **Silk hero:** a WebGL shader with hand-drawn ALSHADH lettering that stitches itself on.
- **Project gallery:** fourteen cards covered in moving abstract fabrics. It slides sideways as you scroll on desktop and swipes on touch screens.
- **Project index:** every public repository, with search, language filters and details.
- **GitHub activity:** contributions, commits and languages, refreshed once a day.
- **Phones and accessibility:** touch versions of the animations, keyboard navigation, and a complete still version for visitors who prefer reduced motion.

## Design

| Silk | Mist | Soft | Strong | Deep |
|---|---|---|---|---|
| Crimson | `#FBE4E3` | `#D72638` | `#98111E` | `#3F0D12` |
| Rose gold | `#FADADD` | `#B66E79` | `#8C4E4F` | `#3B1F1B` |
| Amethyst | `#E6C7E6` | `#A3779D` | `#663399` | `#2E1A47` |
| Sapphire | `#D6E6F3` | `#A6C5D7` | `#0F52BA` | `#000926` |
| Emerald | `#D1F2EB` | `#50C878` | `#0B6E4F` | `#013220` |

Headlines are set in Anybody, a variable font that stretches as you scroll. Text is set in Hanken Grotesk. Both are self-hosted.

## Built with

React 19, Vite, WebGL 2, GSAP ScrollTrigger, Framer Motion and Lenis.

| Path | What it does |
|---|---|
| [`src/components/Silk.jsx`](./src/components/Silk.jsx) | The silk shader and its ripples |
| [`src/components/Patterns.jsx`](./src/components/Patterns.jsx) | The fabrics on the project cards |
| [`src/components/Gallery.jsx`](./src/components/Gallery.jsx) | The scrolling and swiping project gallery |
| [`src/lib/motion.js`](./src/lib/motion.js) | Smooth scrolling and shared motion settings |
| [`src/styles/tokens.css`](./src/styles/tokens.css) | Palettes, type and base styles |

## Updates and hosting

Vercel deploys every push to `main`. Once a day, [a GitHub Action](./.github/workflows/update-github-data.yml) runs [`scripts/fetch-github.mjs`](./scripts/fetch-github.mjs) and commits the result to [`public/data/github.json`](./public/data/github.json), which triggers a new deploy. Private repositories are only ever counted, never named, and no tokens are shipped to the browser.

## Projects

- [ram-diet](https://github.com/alshadnjr/ram-diet): Finds how little memory a Docker app really needs, by giving it less until your own test breaks. Live: https://alshadnjr.github.io/ram-diet/
- [paritylens](https://github.com/alshadnjr/paritylens): Runs the old and new version of your Python on the same inputs, then shows the simplest one where they differ. Live: https://alshadnjr.github.io/paritylens/
- [living-factory](https://github.com/alshadnjr/living-factory): A 3D factory you can ask what's wrong. Tells a failing machine from a broken sensor, and shows the readings that prove it. Live: https://alshadnjr.github.io/living-factory/
- [live-schematic](https://github.com/alshadnjr/live-schematic): Switches an old electrical drawing on. Press its buttons, see where the power goes, and find the broken part. Live: https://alshadnjr.github.io/live-schematic/
- [llm-bug-hunt](https://github.com/alshadnjr/llm-bug-hunt): Small LLM apps, broken on purpose. Find the bug, fix it, and run the tests to prove it. Live: https://alshadnjr.github.io/llm-bug-hunt/
- [undomino](https://github.com/alshadnjr/undomino): An undo button for AI agents. See what they are about to change in Postgres or your files, approve it, and take it back. Live: https://alshadnjr.github.io/undomino/
- [minimum-cost-emergency-network](https://github.com/alshadnjr/minimum-cost-emergency-network): Prim vs Kruskal Minimum Spanning Tree (MST) network modeling 1,255 Bengaluru emergency facilities with a Streamlit dashboard and Flask API.
- [slotwise](https://github.com/alshadnjr/slotwise) (team project): Campus booking for courts, lab gear and rooms on one live timetable, built with React, Express, and MongoDB. Live app: https://slotwise.perfectionists.me
- [bookflow](https://github.com/alshadnjr/bookflow): Full-stack appointment booking web application for small businesses, built with React, Vite, Express, and MongoDB.
- [expense-categorizer](https://github.com/alshadnjr/expense-categorizer): Full-stack web application that classifies bank transaction descriptions into spending categories using a TF-IDF + Logistic Regression model served by FastAPI, with a React (Vite) and Chart.js frontend.
- [detent-relay](https://github.com/alshadnjr/detent-relay): Tactile manual gear shifter companion app for Gemini CLI with real-time tmux synchronization (Electron, React, Framer Motion, Web Audio API).
- [bipartite-resonance](https://github.com/alshadnjr/bipartite-resonance): Graph-based music recommendation system built with Python, NetworkX, Pandas, Matplotlib, and Streamlit using weighted Jaccard similarity.
- [Feedback_engine](https://github.com/alshadnjr/Feedback_engine) (team project, my fork — Team ZE26R13): Multilingual Voice-of-Store feedback classification, safety triage, regional briefs, and emerging-issue detection for ZENITH'26 RT-05. Live demo: https://feedbackengine.perfectionists.me

## Run it locally

```bash
npm install
npm run dev
```

The site opens at http://localhost:5190. To refresh the GitHub data yourself:

```bash
GH_TOKEN=$(gh auth token) node scripts/fetch-github.mjs
```

## Older files

[`profile-readme/`](./profile-readme) and [`scripts/generate-readme-svgs.mjs`](./scripts/generate-readme-svgs.mjs) hold the previous artwork for my GitHub profile. The current version lives in [alshadnjr/alshadnjr](https://github.com/alshadnjr/alshadnjr).
