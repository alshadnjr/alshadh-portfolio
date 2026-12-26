#!/usr/bin/env node
/**
 * Generates pure, self-contained Obsidian Telemetry SVG assets and README.md
 * for Alshadh's GitHub profile repo (alshadnjr/alshadnjr) from public/data/github.json.
 *
 * Every public repository gets its own clickable Obsidian SVG card linking directly to
 * its GitHub repository. Private repositories stay strictly count-only.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../public/data/github.json');
const README_DIR = path.resolve(__dirname, '../profile-readme');
const ASSETS_DIR = path.join(README_DIR, 'assets');

const SITE_URL = (process.env.SITE_URL || 'https://alshadh-portfolio.vercel.app').replace(/\/$/, '');
const EMAIL = 'alshadnjr@gmail.com';
const GMAIL_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;
const RESUME_URL = `${SITE_URL}/assets/Alshadh-Resume.pdf`;
const ALL_REPOS_URL = 'https://github.com/alshadnjr?tab=repositories';

const FONT_DISPLAY = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif`;
const FONT_MONO = `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;

const EXCLUDED_PUBLIC_REPOS = new Set(['alshadh-portfolio']);

const REPO_DISPLAY_TITLES = {
  'bipartite-resonance': 'bipartite-resonance · MelodyMap',
  'minimum-cost-emergency-network': 'minimum-cost-emergency-network · MST',
  Feedback_engine: 'Feedback_engine · Team project (fork)',
};

const REPO_DESCRIPTION_OVERRIDES = {
  'minimum-cost-emergency-network':
    'Prim vs Kruskal Minimum Spanning Tree (MST) network modeling 1,255 Bengaluru emergency facilities with a Streamlit dashboard and Flask API.',
  bookflow:
    'Full-stack appointment booking web application for small businesses, built with React, Vite, Express, and MongoDB.',
  'expense-categorizer':
    'Full-stack web application that classifies bank transaction descriptions into spending categories using a TF-IDF + Logistic Regression model served by FastAPI, with a React (Vite) and Chart.js frontend.',
  'detent-relay':
    'Tactile manual gear shifter companion app for Gemini CLI with real-time tmux synchronization (Electron, React, Framer Motion, Web Audio API).',
  'bipartite-resonance':
    'Graph-based music recommendation system built with Python, NetworkX, Pandas, Matplotlib, and Streamlit using weighted Jaccard similarity.',
  Feedback_engine:
    'Team project (my fork, Team ZE26R13): multilingual Voice-of-Store feedback classification, safety triage, regional briefs, and emerging-issue detection for ZENITH\'26 RT-05.',
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLines(text, maxChars, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > maxChars - 3 ? `${last.slice(0, maxChars - 3)}...` : `${last}...`;
  }
  return lines;
}

function heatFill(level) {
  switch (level) {
    case 'FIRST_QUARTILE':
      return { fill: 'rgba(182, 255, 59, 0.25)', stroke: 'rgba(182, 255, 59, 0.35)' };
    case 'SECOND_QUARTILE':
      return { fill: 'rgba(182, 255, 59, 0.48)', stroke: 'rgba(182, 255, 59, 0.56)' };
    case 'THIRD_QUARTILE':
      return { fill: 'rgba(182, 255, 59, 0.74)', stroke: 'rgba(182, 255, 59, 0.85)' };
    case 'FOURTH_QUARTILE':
      return { fill: '#B6FF3B', stroke: '#D8FF8F' };
    default:
      return { fill: 'rgba(243, 245, 247, 0.05)', stroke: 'rgba(243, 245, 247, 0.08)' };
  }
}

function repoDescription(repo) {
  if (REPO_DESCRIPTION_OVERRIDES[repo.name]) {
    return REPO_DESCRIPTION_OVERRIDES[repo.name];
  }
  if (repo.name === 'careeros-ai') {
    return (
      repo.description ||
      'CareerOS AI - Internship hunting platform with AI matching and pipeline tracking.'
    );
  }
  if (repo.name === 'skinguard-ai') {
    return repo.description && repo.description !== 'SkinGuard AI'
      ? repo.description
      : 'Full-stack wound-healing monitor and skin-lesion screening prototype (React, Express, FastAPI, PyTorch).';
  }
  return repo.description || 'Public GitHub repository.';
}

function buildHeroSvg(data) {
  const { publicRepos, privateRepos, totalContributions } = data.totals;
  return `<svg width="820" height="310" viewBox="0 0 820 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Alshadh - CSE (IoT) Developer Portfolio Hero">
  <title>Alshadh — CSE (IoT) · Full-Stack, AI/ML and IoT</title>
  <style>
    .bg-grid { stroke: rgba(243, 245, 247, 0.055); stroke-width: 1; }
    .trace-base { stroke: rgba(182, 255, 59, 0.24); stroke-width: 1.8; fill: none; }
    .pulse-a {
      stroke: #B6FF3B;
      stroke-width: 2.6;
      stroke-linecap: round;
      fill: none;
      stroke-dasharray: 56 290;
      animation: traceFlow 3.8s linear infinite;
    }
    .pulse-b {
      stroke: #B6FF3B;
      stroke-width: 2.2;
      stroke-linecap: round;
      fill: none;
      stroke-dasharray: 40 310;
      animation: traceFlow 5.2s linear infinite reverse;
    }
    .ring-pulse {
      stroke: #B6FF3B;
      stroke-width: 1.4;
      fill: none;
      transform-box: fill-box;
      transform-origin: center;
      animation: ping 2.6s ease-out infinite;
    }
    .hero-name { font-family: ${FONT_DISPLAY}; font-size: 74px; font-weight: 800; letter-spacing: -2.4px; fill: #F3F5F7; }
    .hero-role { font-family: ${FONT_DISPLAY}; font-size: 18px; font-weight: 500; fill: #B8C2CF; }
    .kicker { font-family: ${FONT_MONO}; font-size: 13px; letter-spacing: 2px; fill: #B6FF3B; }
    .meta { font-family: ${FONT_MONO}; font-size: 12.5px; letter-spacing: 1.1px; fill: #8B95A5; }
    .meta-val { font-family: ${FONT_MONO}; font-size: 13px; font-weight: 700; fill: #F3F5F7; }
    .meta-lime { font-family: ${FONT_MONO}; font-size: 13px; font-weight: 700; fill: #B6FF3B; }
    @keyframes traceFlow {
      from { stroke-dashoffset: 346; }
      to { stroke-dashoffset: 0; }
    }
    @keyframes ping {
      0% { transform: scale(1); opacity: 0.85; }
      100% { transform: scale(2.3); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse-a, .pulse-b, .ring-pulse { animation: none; }
      .pulse-a, .pulse-b { stroke-dasharray: none; opacity: 0.55; }
    }
  </style>

  <defs>
    <radialGradient id="heroGlow" cx="80%" cy="32%" r="58%">
      <stop offset="0%" stop-color="#B6FF3B" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#090B0E" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="820" height="310" rx="18" fill="#090B0E" />
  <rect x="1" y="1" width="818" height="308" rx="17" stroke="rgba(243,245,247,0.12)" stroke-width="1.5" />
  <rect width="820" height="310" rx="18" fill="url(#heroGlow)" />

  <line x1="0" y1="68" x2="820" y2="68" class="bg-grid" />
  <line x1="0" y1="150" x2="820" y2="150" class="bg-grid" />
  <line x1="0" y1="242" x2="820" y2="242" class="bg-grid" />
  <line x1="450" y1="0" x2="450" y2="242" class="bg-grid" />
  <line x1="635" y1="0" x2="635" y2="242" class="bg-grid" />

  <path d="M450 86 L540 86 L578 124 L694 124 L732 86 L792 86" class="trace-base" />
  <path d="M450 86 L540 86 L578 124 L694 124 L732 86 L792 86" class="pulse-a" />
  <path d="M482 192 L584 192 L620 156 L724 156 L760 192 L796 192" class="trace-base" />
  <path d="M482 192 L584 192 L620 156 L724 156 L760 192 L796 192" class="pulse-b" />
  <path d="M620 156 L620 46 L776 46" class="trace-base" />
  <path d="M620 156 L620 46 L776 46" class="pulse-a" />
  <path d="M578 124 L578 214 L680 214" class="trace-base" />

  <circle cx="578" cy="124" r="5" fill="#B6FF3B" />
  <circle cx="578" cy="124" r="6.5" class="ring-pulse" />
  <circle cx="620" cy="156" r="5" fill="#B6FF3B" />
  <circle cx="620" cy="156" r="6.5" class="ring-pulse" />
  <circle cx="694" cy="124" r="4" fill="#B6FF3B" />
  <circle cx="776" cy="46" r="4" fill="#B6FF3B" />
  <circle cx="792" cy="86" r="4" fill="#B6FF3B" />

  <rect x="34" y="34" width="336" height="28" rx="14" fill="rgba(182,255,59,0.08)" stroke="rgba(182,255,59,0.34)" />
  <circle cx="51" cy="48" r="4.5" fill="#B6FF3B" />
  <text x="65" y="52.5" class="kicker">CSE-IOT · FULL-STACK &amp; AI/ML</text>

  <text x="34" y="142" class="hero-name">Alshadh<tspan fill="#B6FF3B">.</tspan></text>
  <text x="36" y="180" class="hero-role">CSE (IoT) Student at Jain University, Bengaluru</text>
  <text x="36" y="206" class="hero-role" fill="#8B95A5">Building practical Web, ML &amp; IoT systems in dark interfaces</text>

  <text x="36" y="281" class="meta">PUBLIC REPOS</text>
  <text x="148" y="281" class="meta-lime">${String(publicRepos).padStart(2, '0')}</text>

  <text x="206" y="281" class="meta">PRIVATE</text>
  <text x="275" y="281" class="meta-val">${String(privateRepos).padStart(2, '0')} (TOTALS ONLY)</text>

  <text x="444" y="281" class="meta">1Y CONTRIBUTIONS</text>
  <text x="588" y="281" class="meta-lime">${totalContributions}</text>

  <text x="786" y="281" text-anchor="end" class="kicker">OPEN LIVE SITE -&gt;</text>
</svg>
`;
}

function buildButtonSvg({ width, label, sublabel, variant }) {
  const isPrimary = variant === 'primary';
  const isAccentBorder = variant === 'accent';
  const bg = isPrimary ? '#B6FF3B' : '#11151B';
  const stroke = isPrimary ? '#B6FF3B' : isAccentBorder ? '#B6FF3B' : 'rgba(243,245,247,0.26)';
  const titleColor = isPrimary ? '#090B0E' : '#F3F5F7';
  const subColor = isPrimary ? 'rgba(9,11,14,0.72)' : '#B6FF3B';

  return `<svg width="${width}" height="56" viewBox="0 0 ${width} 56" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}">
  <title>${esc(label)}</title>
  <rect x="1" y="1" width="${width - 2}" height="54" rx="12" fill="${bg}" stroke="${stroke}" stroke-width="1.5" />
  <text x="${width / 2}" y="26" text-anchor="middle" font-family="${FONT_DISPLAY}" font-size="16" font-weight="700" fill="${titleColor}">${esc(label)}</text>
  <text x="${width / 2}" y="43" text-anchor="middle" font-family="${FONT_MONO}" font-size="11" letter-spacing="1" fill="${subColor}">${esc(sublabel)}</text>
</svg>
`;
}

function buildAboutPanelSvg() {
  return `<svg width="820" height="310" viewBox="0 0 820 310" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="About Alshadh panel linking to portfolio About section">
  <title>01 // Operator Profile — About Alshadh</title>
  <style>
    .kicker { font-family: ${FONT_MONO}; font-size: 13px; letter-spacing: 2px; fill: #B6FF3B; }
    .heading { font-family: ${FONT_DISPLAY}; font-size: 27px; font-weight: 700; fill: #F3F5F7; }
    .body { font-family: ${FONT_DISPLAY}; font-size: 15.5px; fill: #B2BCC9; }
    .card-title { font-family: ${FONT_DISPLAY}; font-size: 16.5px; font-weight: 700; fill: #F3F5F7; }
    .card-desc { font-family: ${FONT_DISPLAY}; font-size: 13.5px; fill: #9AA4B2; }
    .mono { font-family: ${FONT_MONO}; font-size: 12.5px; fill: #8B95A5; }
    .lime-mono { font-family: ${FONT_MONO}; font-size: 12.5px; fill: #B6FF3B; }
    .blink { animation: blinkDot 2.2s ease-in-out infinite; }
    @keyframes blinkDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
    @media (prefers-reduced-motion: reduce) { .blink { animation: none; } }
  </style>

  <rect width="820" height="310" rx="18" fill="#090B0E" />
  <rect x="1" y="1" width="818" height="308" rx="17" stroke="rgba(243,245,247,0.12)" stroke-width="1.5" />

  <circle cx="38" cy="39" r="4" fill="#B6FF3B" class="blink" />
  <text x="52" y="43.5" class="kicker">01 // OPERATOR PROFILE · ABOUT</text>
  <text x="786" y="43.5" text-anchor="end" class="lime-mono">VIEW #ABOUT -&gt;</text>

  <text x="34" y="82" class="heading">CSE (IoT) Undergraduate at Jain University, Bengaluru</text>
  <text x="34" y="110" class="body">Building full-stack web apps, ML vision pipelines, and connected telemetry systems.</text>

  <rect x="34" y="136" width="238" height="96" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="50" y="162" class="lime-mono">01 // WEB STACK</text>
  <text x="50" y="187" class="card-title">React · Next.js · Node</text>
  <text x="50" y="210" class="card-desc">TypeScript, MongoDB, Prisma</text>

  <rect x="291" y="136" width="238" height="96" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="307" y="162" class="lime-mono">02 // AI + ML</text>
  <text x="307" y="187" class="card-title">PyTorch · scikit-learn</text>
  <text x="307" y="210" class="card-desc">FastAPI, YOLOv8, NetworkX</text>

  <rect x="548" y="136" width="238" height="96" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="564" y="162" class="lime-mono">03 // CSE-IOT</text>
  <text x="564" y="187" class="card-title">Telemetry &amp; Graphs</text>
  <text x="564" y="210" class="card-desc">Socket.IO, Prim/Kruskal MST</text>

  <rect x="34" y="248" width="752" height="40" rx="10" fill="#11151B" stroke="rgba(182,255,59,0.22)" />
  <text x="50" y="272.5" class="mono">SPOKEN LANGUAGES (SPEAK · WRITE · READ):</text>
  <text x="770" y="272.5" text-anchor="end" class="lime-mono">English · Malayalam · Tamil · Hindi</text>
</svg>
`;
}

function buildProjectsHeaderSvg(data) {
  return `<svg width="820" height="86" viewBox="0 0 820 86" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Public Repositories Section Header linking to live Projects filter">
  <title>02 // All Public Repositories (${data.totals.publicRepos} Public · ${data.totals.privateRepos} Private Totals-Only)</title>
  <rect width="820" height="86" rx="16" fill="#090B0E" />
  <rect x="1" y="1" width="818" height="84" rx="15" stroke="rgba(243,245,247,0.12)" stroke-width="1.5" />
  <text x="28" y="34" font-family="${FONT_MONO}" font-size="13" letter-spacing="1.6" fill="#B6FF3B">02 // ALL REPOSITORIES (${String(data.totals.publicRepos).padStart(2, '0')} PUBLIC · ${String(data.totals.privateRepos).padStart(2, '0')} PRIVATE)</text>
  <text x="792" y="34" text-anchor="end" font-family="${FONT_MONO}" font-size="12.5" fill="#B6FF3B">VIEW #PROJECTS -&gt;</text>
  <text x="28" y="64" font-family="${FONT_DISPLAY}" font-size="24" font-weight="700" fill="#F3F5F7">Click any card to open its repository directly on GitHub</text>
</svg>
`;
}

function buildRepoCardSvg(repo, { featured = false } = {}) {
  const width = featured ? 820 : 402;
  const height = featured ? 176 : 168;
  const title = REPO_DISPLAY_TITLES[repo.name] || repo.name;
  const descLines = wrapLines(repoDescription(repo), featured ? 86 : 44, 2);
  const topLangs = (repo.languages || []).slice(0, featured ? 4 : 3);
  const commitBadge =
    repo.totalBranchCommits !== repo.myCommits
      ? `${repo.myCommits} MINE / ${repo.totalBranchCommits}`
      : `${repo.myCommits} COMMIT${repo.myCommits === 1 ? '' : 'S'}`;

  let chipX = 24;
  const chipY = height - 42;
  const chipsSvg =
    topLangs.length > 0
      ? topLangs
          .map((lang) => {
            const label = lang.name;
            const w = Math.max(66, label.length * 7.8 + 26);
            if (chipX + w > width - 104) return '';
            const c = `<rect x="${chipX}" y="${chipY}" width="${w}" height="24" rx="12" fill="rgba(243,245,247,0.05)" stroke="rgba(243,245,247,0.12)" /><circle cx="${chipX + 12}" cy="${chipY + 12}" r="3.5" fill="${esc(lang.color)}" /><text x="${chipX + 21}" y="${chipY + 16}" font-family="${FONT_MONO}" font-size="11" fill="#DCE3EC">${esc(label)}</text>`;
            chipX += w + 7;
            return c;
          })
          .join('')
      : `<text x="24" y="${chipY + 16}" font-family="${FONT_MONO}" font-size="11" fill="#8B95A5">Profile README + Animated SVGs</text>`;

  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="24" y="${88 + idx * 21}" font-family="${FONT_DISPLAY}" font-size="${featured ? '15.5' : '14'}" fill="#A9B3C1">${esc(line)}</text>`
    )
    .join('');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)} GitHub repository card">
  <title>${esc(title)} — ${esc(repoDescription(repo))}</title>
  <rect width="${width}" height="${height}" rx="16" fill="#11151B" />
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="15" stroke="${featured ? '#B6FF3B' : 'rgba(243,245,247,0.13)'}" stroke-width="1.5" stroke-opacity="${featured ? '0.65' : '1'}" />

  <text x="24" y="30" font-family="${FONT_MONO}" font-size="11.5" letter-spacing="1.2" fill="#B6FF3B">${featured ? 'FEATURED // PUBLIC REPO' : repo.isFork ? 'PUBLIC · FORK' : 'PUBLIC REPO'} · ${esc(commitBadge)}</text>
  <text x="${width - 24}" y="30" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" fill="#B6FF3B">OPEN REPO -&gt;</text>

  <text x="24" y="60" font-family="${FONT_DISPLAY}" font-size="${featured ? '24' : title.length > 26 ? '16' : '19.5'}" font-weight="700" fill="#F3F5F7">${esc(title)}</text>
  ${descSvg}
  ${chipsSvg}
</svg>
`;
}

function buildProjectsFooterSvg(data) {
  return `<svg width="820" height="84" viewBox="0 0 820 84" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Non-public builds TableWatch AI and Avishkar plus private repo count">
  <title>Off-GitHub Builds and Private Totals</title>
  <rect width="820" height="84" rx="14" fill="#11151B" />
  <rect x="1" y="1" width="818" height="82" rx="13" stroke="rgba(243,245,247,0.12)" stroke-dasharray="5 5" />
  <text x="26" y="34" font-family="${FONT_MONO}" font-size="12" fill="#FFD166">NO PUBLIC REPO: TableWatch AI (YOLOv8, OpenCV, Socket.IO) · Avishkar (Team Project · Synthetic-data audit)</text>
  <text x="26" y="60" font-family="${FONT_MONO}" font-size="12" fill="#8B95A5">PRIVACY GUARDRAIL: ${String(data.totals.privateRepos).padStart(2, '0')} PRIVATE REPOS TRACKED IN TOTALS ONLY · VIEW ALL PROJECTS AT #PROJECTS -&gt;</text>
</svg>
`;
}

function buildSkillsPanelSvg(data) {
  const langs = data.languageBreakdown.slice(0, 5);
  let chipX = 34;
  const langChips = langs
    .map((lang) => {
      const label = `${lang.name} ${lang.percentage}%`;
      const w = Math.max(90, label.length * 8.2 + 34);
      if (chipX + w > 790) return '';
      const svg = `
        <rect x="${chipX}" y="96" width="${w}" height="34" rx="10" fill="#11151B" stroke="rgba(243,245,247,0.14)" />
        <circle cx="${chipX + 16}" cy="113" r="4.5" fill="${esc(lang.color)}" />
        <text x="${chipX + 28}" y="117.5" class="chip-text">${esc(label)}</text>
      `;
      chipX += w + 10;
      return svg;
    })
    .join('');

  return `<svg width="820" height="334" viewBox="0 0 820 334" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Skills panel listing measured languages and grouped Web, AI/ML, and IoT tools">
  <title>03 // Technical Capabilities (No Percentage Bars)</title>
  <style>
    .kicker { font-family: ${FONT_MONO}; font-size: 13px; letter-spacing: 2px; fill: #B6FF3B; }
    .heading { font-family: ${FONT_DISPLAY}; font-size: 27px; font-weight: 700; fill: #F3F5F7; }
    .col-title { font-family: ${FONT_DISPLAY}; font-size: 18px; font-weight: 700; fill: #F3F5F7; }
    .chip-text { font-family: ${FONT_MONO}; font-size: 12.5px; fill: #E2E8F0; }
    .tool-line { font-family: ${FONT_DISPLAY}; font-size: 14px; fill: #A9B3C1; }
    .lime-mono { font-family: ${FONT_MONO}; font-size: 12.5px; fill: #B6FF3B; }
  </style>

  <rect width="820" height="334" rx="18" fill="#090B0E" />
  <rect x="1" y="1" width="818" height="332" rx="17" stroke="rgba(243,245,247,0.12)" stroke-width="1.5" />

  <text x="34" y="42" class="kicker">03 // SKILLS &amp; MEASURED LANGUAGES</text>
  <text x="786" y="42" text-anchor="end" class="lime-mono">VIEW #SKILLS -&gt;</text>
  <text x="34" y="76" class="heading">Code-Verified Stack Grouped by Domain</text>

  ${langChips}

  <rect x="34" y="148" width="238" height="156" rx="14" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="52" y="174" class="lime-mono">DOMAIN 01 // WEB</text>
  <text x="52" y="200" class="col-title">Web Engineering</text>
  <text x="52" y="226" class="tool-line">React · Next.js · Vite · Stripe</text>
  <text x="52" y="248" class="tool-line">TypeScript · Tailwind · Motion</text>
  <text x="52" y="270" class="tool-line">Node · Express · MongoDB</text>
  <text x="52" y="292" class="tool-line">Prisma · Supabase · Electron</text>

  <rect x="291" y="148" width="238" height="156" rx="14" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="309" y="174" class="lime-mono">DOMAIN 02 // AI + ML</text>
  <text x="309" y="200" class="col-title">AI / ML &amp; Graphs</text>
  <text x="309" y="226" class="tool-line">PyTorch · FastAPI · Flask</text>
  <text x="309" y="248" class="tool-line">YOLOv8 · OpenCV · Streamlit</text>
  <text x="309" y="270" class="tool-line">scikit-learn · LightGBM · pandas</text>
  <text x="309" y="292" class="tool-line">NetworkX · Prim &amp; Kruskal MST</text>

  <rect x="548" y="148" width="238" height="156" rx="14" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="566" y="174" class="lime-mono">DOMAIN 03 // IOT</text>
  <text x="566" y="200" class="col-title">IoT &amp; Systems</text>
  <text x="566" y="226" class="tool-line">CSE-IoT Sensor Telemetry</text>
  <text x="566" y="248" class="tool-line">Socket.IO Real-Time Bus</text>
  <text x="566" y="270" class="tool-line">Emergency Network Routing</text>
  <text x="566" y="292" class="tool-line">Docker · GitHub Actions · Vercel</text>
</svg>
`;
}

function buildTelemetryPanelSvg(data) {
  const { publicRepos, privateRepos, totalContributions, commitContributions } = data.totals;
  const weeks = data.contributionCalendar?.weeks || [];
  const startX = 52;
  const startY = 178;
  const cell = 11;
  const gap = 2.8;

  const heatmapCells = weeks
    .slice(-52)
    .map((week, wIdx) =>
      week
        .map((day, dIdx) => {
          const { fill, stroke } = heatFill(day.level);
          const x = (startX + wIdx * (cell + gap)).toFixed(1);
          const y = (startY + dIdx * (cell + gap)).toFixed(1);
          return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="0.6" />`;
        })
        .join('')
    )
    .join('');

  const sortedRepos = [...data.publicRepos]
    .filter((r) => !EXCLUDED_PUBLIC_REPOS.has(r.name))
    .sort((a, b) => (b.myCommits || 0) - (a.myCommits || 0));
  const maxCommits = Math.max(1, ...sortedRepos.map((r) => r.myCommits || 0));
  const bottomBoxH = Math.max(168, 56 + sortedRepos.length * 29);
  const totalH = 298 + bottomBoxH + 18;

  const commitBars = sortedRepos
    .map((repo, idx) => {
      const y = 348 + idx * 29;
      const ratio = (repo.myCommits || 0) / maxCommits;
      const barWidth = Math.max(repo.myCommits > 0 ? 12 : 0, Math.round(ratio * 330));
      const labelRight =
        repo.totalBranchCommits !== repo.myCommits
          ? `${repo.myCommits} mine / ${repo.totalBranchCommits} total`
          : `${repo.myCommits} mine`;
      const shortName = repo.name.length > 26 ? `${repo.name.slice(0, 24)}..` : repo.name;
      return `
        <text x="50" y="${y}" class="bar-label">${esc(shortName)}</text>
        <text x="380" y="${y}" text-anchor="end" class="${repo.myCommits ? 'lime-mono' : 'mono'}">${esc(labelRight)}</text>
        <rect x="50" y="${y + 6}" width="330" height="6" rx="3" fill="rgba(243,245,247,0.07)" />
        ${barWidth > 0 ? `<rect x="50" y="${y + 6}" width="${barWidth}" height="6" rx="3" fill="#B6FF3B" />` : ''}
      `;
    })
    .join('');

  const topLangs = data.languageBreakdown.slice(0, 6);
  let langBarX = 438;
  const totalBarW = 330;
  const stackedSegments = topLangs
    .map((lang) => {
      const w = Math.max(3, Math.round((lang.percentage / 100) * totalBarW));
      const rect = `<rect x="${langBarX}" y="334" width="${w}" height="14" fill="${esc(lang.color)}" />`;
      langBarX += w;
      return rect;
    })
    .join('');

  const langLegend = topLangs
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const lx = 438 + col * 172;
      const ly = 378 + row * 32;
      return `
        <circle cx="${lx + 5}" cy="${ly - 4}" r="4.5" fill="${esc(lang.color)}" />
        <text x="${lx + 16}" y="${ly}" class="bar-label">${esc(lang.name)}</text>
        <text x="${lx + 154}" y="${ly}" text-anchor="end" class="mono">${lang.percentage}%</text>
      `;
    })
    .join('');

  const syncedDate = new Date(data.generatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return `<svg width="820" height="${totalH}" viewBox="0 0 820 ${totalH}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Verified GitHub Telemetry panel with 52-week contribution heatmap, authored commits, and language split">
  <title>04 // Verified GitHub Telemetry</title>
  <style>
    .kicker { font-family: ${FONT_MONO}; font-size: 13px; letter-spacing: 2px; fill: #B6FF3B; }
    .heading { font-family: ${FONT_DISPLAY}; font-size: 27px; font-weight: 700; fill: #F3F5F7; }
    .stat-num { font-family: ${FONT_DISPLAY}; font-size: 26px; font-weight: 700; fill: #F3F5F7; }
    .stat-lime { font-family: ${FONT_DISPLAY}; font-size: 26px; font-weight: 700; fill: #B6FF3B; }
    .bar-label { font-family: ${FONT_DISPLAY}; font-size: 13px; font-weight: 600; fill: #E2E8F0; }
    .mono { font-family: ${FONT_MONO}; font-size: 11.5px; fill: #8B95A5; }
    .lime-mono { font-family: ${FONT_MONO}; font-size: 11.5px; fill: #B6FF3B; }
    .sweep { animation: sweepBar 4.5s ease-in-out infinite; }
    @keyframes sweepBar { 0%, 100% { opacity: 0.16; } 50% { opacity: 0.48; } }
    @media (prefers-reduced-motion: reduce) { .sweep { animation: none; } }
  </style>

  <rect width="820" height="${totalH}" rx="18" fill="#090B0E" />
  <rect x="1" y="1" width="818" height="${totalH - 2}" rx="17" stroke="rgba(243,245,247,0.12)" stroke-width="1.5" />

  <text x="34" y="42" class="kicker">04 // LIVE GITHUB TELEMETRY (DAILY ACTION)</text>
  <text x="786" y="42" text-anchor="end" class="lime-mono">VIEW #TELEMETRY -&gt;</text>
  <text x="34" y="74" class="heading">Contribution Heatmap, Authored Commits &amp; Languages</text>

  <rect x="34" y="90" width="176" height="58" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="48" y="110" class="mono">1Y CONTRIBUTIONS</text>
  <text x="48" y="138" class="stat-lime">${totalContributions}</text>

  <rect x="226" y="90" width="176" height="58" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="240" y="110" class="mono">COMMITS</text>
  <text x="240" y="138" class="stat-num">${commitContributions}</text>

  <rect x="418" y="90" width="176" height="58" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="432" y="110" class="mono">PUBLIC / PRIVATE</text>
  <text x="432" y="138" class="stat-num">${publicRepos} <tspan font-size="14" fill="#8B95A5">/ ${privateRepos} priv</tspan></text>

  <rect x="610" y="90" width="176" height="58" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="624" y="110" class="mono">LAST SYNC</text>
  <text x="624" y="137" font-family="${FONT_DISPLAY}" font-size="18" font-weight="700" fill="#F3F5F7">${esc(syncedDate)}</text>

  <rect x="34" y="160" width="752" height="126" rx="12" fill="#11151B" stroke="rgba(182,255,59,0.22)" />
  ${heatmapCells}
  <line x1="52" y1="276" x2="768" y2="276" stroke="#B6FF3B" stroke-width="1.5" class="sweep" />

  <rect x="34" y="298" width="366" height="${bottomBoxH}" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="50" y="318" class="lime-mono">MY COMMITS PER PUBLIC REPO (EXCL. UPSTREAM)</text>
  ${commitBars}

  <rect x="418" y="298" width="368" height="${bottomBoxH}" rx="12" fill="#11151B" stroke="rgba(243,245,247,0.1)" />
  <text x="438" y="318" class="lime-mono">BYTE-WEIGHTED LANGUAGE SHARE</text>
  <clipPath id="langClip">
    <rect x="438" y="334" width="330" height="14" rx="7" />
  </clipPath>
  <g clip-path="url(#langClip)">
    ${stackedSegments}
  </g>
  ${langLegend}
</svg>
`;
}

function orderPublicRepos(repos) {
  const priority = [
    'careeros-ai',
    'skinguard-ai',
    'bipartite-resonance',
    'minimum-cost-emergency-network',
    'detent-relay',
    'bookflow',
    'expense-categorizer',
    'Feedback_engine',
    'alshadnjr',
  ];
  return [...repos]
    .filter((r) => !EXCLUDED_PUBLIC_REPOS.has(r.name))
    .sort((a, b) => {
    const ia = priority.indexOf(a.name);
    const ib = priority.indexOf(b.name);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.name.localeCompare(b.name);
  });
}

function buildReadmeMd(orderedRepos) {
  const featured = orderedRepos.find((r) => r.name === 'careeros-ai');
  const others = orderedRepos.filter((r) => r.name !== 'careeros-ai');

  const pairs = [];
  for (let i = 0; i < others.length; i += 2) {
    const left = others[i];
    const right = others[i + 1];
    const leftLink = `<a href="${left.url}"><img src="./assets/repo-${left.name}.svg" alt="${esc(REPO_DISPLAY_TITLES[left.name] || left.name)}: ${esc(repoDescription(left))}" width="402" /></a>`;
    if (right) {
      const rightLink = `<a href="${right.url}"><img src="./assets/repo-${right.name}.svg" alt="${esc(REPO_DISPLAY_TITLES[right.name] || right.name)}: ${esc(repoDescription(right))}" width="402" /></a>`;
      pairs.push(`${leftLink}\n  &nbsp;\n  ${rightLink}`);
    } else {
      pairs.push(leftLink);
    }
  }

  return `<div align="center">
  <a href="${SITE_URL}">
    <img src="./assets/hero.svg" alt="Alshadh - CSE (IoT) at Jain University, Full-Stack, AI/ML and IoT Portfolio Hero" width="100%" />
  </a>

  <br /><br />

  <a href="${RESUME_URL}">
    <img src="./assets/btn-resume.svg" alt="View resume PDF" width="164" height="52" />
  </a>
  &nbsp;
  <a href="${GMAIL_URL}">
    <img src="./assets/btn-email.svg" alt="Email me in Gmail (alshadnjr@gmail.com)" width="156" height="52" />
  </a>
  &nbsp;
  <a href="${ALL_REPOS_URL}">
    <img src="./assets/btn-repos.svg" alt="View all GitHub repositories" width="156" height="52" />
  </a>
  &nbsp;
  <a href="${SITE_URL}">
    <img src="./assets/btn-live.svg" alt="Open live Obsidian Telemetry portfolio website" width="164" height="52" />
  </a>

  <br /><br />

  <a href="${SITE_URL}/#about">
    <img src="./assets/panel-about.svg" alt="About Alshadh: CSE (IoT) student, Web, AI/ML, IoT focus, and spoken languages" width="100%" />
  </a>

  <br /><br />

  <a href="${SITE_URL}/#projects">
    <img src="./assets/panel-projects-header.svg" alt="All Public Repositories section header linking to live portfolio Projects" width="100%" />
  </a>

  <br />

  ${
    featured
      ? `<a href="${featured.url}">
    <img src="./assets/repo-${featured.name}.svg" alt="${esc(featured.name)}: ${esc(repoDescription(featured))}" width="100%" />
  </a>\n\n  <br />`
      : ''
  }

  ${pairs.join('\n\n  <br />\n\n  ')}

  <br /><br />

  <a href="${SITE_URL}/#projects">
    <img src="./assets/panel-projects-footer.svg" alt="Off-GitHub builds (TableWatch AI, Avishkar Team Project) and private repository totals" width="100%" />
  </a>

  <br /><br />

  <a href="${SITE_URL}/#skills">
    <img src="./assets/panel-skills.svg" alt="Skills and measured languages grouped across Web, AI/ML, and IoT" width="100%" />
  </a>

  <br /><br />

  <a href="${SITE_URL}/#telemetry">
    <img src="./assets/panel-telemetry.svg" alt="Verified GitHub telemetry: 52-week contribution heatmap, authored commits per repo, and language split" width="100%" />
  </a>
</div>
`;
}

async function main() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  const data = JSON.parse(raw);

  await fs.rm(ASSETS_DIR, { recursive: true, force: true });
  await fs.mkdir(ASSETS_DIR, { recursive: true });

  const orderedRepos = orderPublicRepos(data.publicRepos || []);

  const writes = [
    fs.writeFile(path.join(ASSETS_DIR, 'hero.svg'), buildHeroSvg(data), 'utf8'),
    fs.writeFile(
      path.join(ASSETS_DIR, 'btn-resume.svg'),
      buildButtonSvg({ width: 178, label: 'View resume', sublabel: 'PDF', variant: 'accent' }),
      'utf8'
    ),
    fs.writeFile(
      path.join(ASSETS_DIR, 'btn-email.svg'),
      buildButtonSvg({ width: 168, label: 'Email me', sublabel: 'GMAIL', variant: 'accent' }),
      'utf8'
    ),
    fs.writeFile(
      path.join(ASSETS_DIR, 'btn-repos.svg'),
      buildButtonSvg({ width: 168, label: 'All repos', sublabel: 'GITHUB', variant: 'ghost' }),
      'utf8'
    ),
    fs.writeFile(
      path.join(ASSETS_DIR, 'btn-live.svg'),
      buildButtonSvg({ width: 178, label: 'Live site', sublabel: 'VERCEL ->', variant: 'primary' }),
      'utf8'
    ),
    fs.writeFile(path.join(ASSETS_DIR, 'panel-about.svg'), buildAboutPanelSvg(), 'utf8'),
    fs.writeFile(path.join(ASSETS_DIR, 'panel-projects-header.svg'), buildProjectsHeaderSvg(data), 'utf8'),
    fs.writeFile(path.join(ASSETS_DIR, 'panel-projects-footer.svg'), buildProjectsFooterSvg(data), 'utf8'),
    fs.writeFile(path.join(ASSETS_DIR, 'panel-skills.svg'), buildSkillsPanelSvg(data), 'utf8'),
    fs.writeFile(path.join(ASSETS_DIR, 'panel-telemetry.svg'), buildTelemetryPanelSvg(data), 'utf8'),
    fs.writeFile(path.join(README_DIR, 'README.md'), buildReadmeMd(orderedRepos), 'utf8'),
  ];

  for (const repo of orderedRepos) {
    writes.push(
      fs.writeFile(
        path.join(ASSETS_DIR, `repo-${repo.name}.svg`),
        buildRepoCardSvg(repo, { featured: repo.name === 'careeros-ai' }),
        'utf8'
      )
    );
  }

  await Promise.all(writes);
  console.log(
    `Generated profile README + ${writes.length - 1} SVGs (covering all ${orderedRepos.length} public repos, SITE_URL=${SITE_URL})`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
