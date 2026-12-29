#!/usr/bin/env node
/**
 * Fetches live GitHub portfolio telemetry for alshadnjr via GraphQL + REST APIs.
 * - Uses GH_TOKEN / GITHUB_TOKEN from environment (read-only token in CI secrets).
 * - Never writes private repo names, descriptions, URLs, or code to output JSON.
 * - Counts ONLY commits authored by the account owner per public repo.
 * - Extracts confirmed tools from each public repo's dependency manifests.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../public/data/github.json');
const USERNAME = process.env.GH_USERNAME || 'alshadnjr';
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';

const KNOWN_TOOL_MAP = {
  next: 'Next.js',
  react: 'React',
  'framer-motion': 'Framer Motion',
  tailwindcss: 'Tailwind CSS',
  prisma: 'Prisma',
  '@prisma/client': 'Prisma',
  '@supabase/supabase-js': 'Supabase',
  '@tanstack/react-query': 'React Query',
  zustand: 'Zustand',
  electron: 'Electron',
  vite: 'Vite',
  express: 'Express',
  mongoose: 'Mongoose',
  sharp: 'Sharp',
  cloudinary: 'Cloudinary',
  zod: 'Zod',
  stripe: 'Stripe',
  'chart.js': 'Chart.js',
  fastapi: 'FastAPI',
  flask: 'Flask',
  networkx: 'NetworkX',
  torch: 'PyTorch',
  torchvision: 'TorchVision',
  pandas: 'pandas',
  'scikit-learn': 'scikit-learn',
  matplotlib: 'matplotlib',
  polars: 'Polars',
  duckdb: 'DuckDB',
  lightgbm: 'LightGBM',
  transformers: 'Transformers',
  streamlit: 'Streamlit',
  jspdf: 'jsPDF',
};

// Names too short or too common to search for in requirements.txt, so only matched as npm packages.
const NPM_TOOL_MAP = {
  ...KNOWN_TOOL_MAP,
  three: 'Three.js',
  pg: 'PostgreSQL',
  mqtt: 'MQTT',
  '@modelcontextprotocol/sdk': 'MCP',
};

const MANIFEST_PATHS = [
  'package.json',
  'client/package.json',
  'server/package.json',
  'site/package.json',
  'ml-service/requirements.txt',
  'server/requirements.txt',
  'requirements.txt',
  'pyproject.toml',
];

async function githubGraphQL(query, variables = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'User-Agent': 'alshadh-portfolio-fetcher',
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data;
}

async function githubRest(endpoint) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'alshadh-portfolio-fetcher',
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  const res = await fetch(`https://api.github.com/${endpoint}`, { headers });
  if (!res.ok) return null;
  return res.json();
}

async function fetchRepoConfirmedTools(owner, repoName) {
  const found = new Set();
  const manifestsRead = [];

  for (const manifestPath of MANIFEST_PATHS) {
    const file = await githubRest(`repos/${owner}/${repoName}/contents/${manifestPath}`);
    if (!file || !file.content) continue;
    manifestsRead.push(manifestPath);
    const decoded = Buffer.from(file.content, 'base64').toString('utf8');

    if (manifestPath.endsWith('package.json')) {
      try {
        const pkg = JSON.parse(decoded);
        const deps = { ...pkg.dependencies, ...pkg.devDependencies };
        for (const dep of Object.keys(deps)) {
          if (NPM_TOOL_MAP[dep]) found.add(NPM_TOOL_MAP[dep]);
        }
      } catch {
        // Ignore malformed manifest
      }
    } else {
      const lower = decoded.toLowerCase();
      for (const [key, label] of Object.entries(KNOWN_TOOL_MAP)) {
        if (lower.includes(key.toLowerCase())) {
          found.add(label);
        }
      }
    }
  }

  return {
    confirmedTools: Array.from(found),
    manifestsRead,
  };
}

async function main() {
  if (!TOKEN) {
    throw new Error(
      'GH_TOKEN or GITHUB_TOKEN is required so contribution calendar and repo privacy totals can be fetched.'
    );
  }

  // First get user node ID for exact author filtering in GraphQL commit history
  const idData = await githubGraphQL(
    `query($login: String!) {
      user(login: $login) {
        id
        login
        name
        bio
        location
        url
        followers { totalCount }
        following { totalCount }
      }
    }`,
    { login: USERNAME }
  );

  const user = idData.user;
  if (!user) throw new Error(`GitHub user ${USERNAME} not found`);

  const query = `
    query($login: String!, $userId: ID!) {
      user(login: $login) {
        privateRepos: repositories(privacy: PRIVATE, ownerAffiliations: OWNER) {
          totalCount
        }
        publicRepos: repositories(
          privacy: PUBLIC
          first: 50
          ownerAffiliations: OWNER
          orderBy: { field: PUSHED_AT, direction: DESC }
        ) {
          totalCount
          nodes {
            name
            description
            url
            homepageUrl
            createdAt
            updatedAt
            pushedAt
            isFork
            stargazerCount
            forkCount
            primaryLanguage {
              name
              color
            }
            repositoryTopics(first: 10) {
              nodes {
                topic { name }
              }
            }
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              totalSize
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
            defaultBranchRef {
              name
              target {
                ... on Commit {
                  totalAll: history { totalCount }
                  totalMine: history(author: { id: $userId }) { totalCount }
                }
              }
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalRepositoryContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const data = await githubGraphQL(query, { login: USERNAME, userId: user.id });
  const ghUser = data.user;

  const languageTotals = new Map();
  const allConfirmedTools = new Set();
  const publicRepos = [];

  for (const repo of ghUser.publicRepos.nodes) {
    const langs = (repo.languages?.edges || []).map((edge) => ({
      name: edge.node.name,
      color: edge.node.color || '#9AA4B2',
      bytes: edge.size,
    }));

    for (const lang of langs) {
      const prev = languageTotals.get(lang.name) || {
        name: lang.name,
        color: lang.color,
        bytes: 0,
      };
      prev.bytes += lang.bytes;
      languageTotals.set(lang.name, prev);
    }

    const { confirmedTools, manifestsRead } = await fetchRepoConfirmedTools(USERNAME, repo.name);
    for (const tool of confirmedTools) allConfirmedTools.add(tool);

    const myCommits = repo.defaultBranchRef?.target?.totalMine?.totalCount ?? 0;
    const totalBranchCommits = repo.defaultBranchRef?.target?.totalAll?.totalCount ?? 0;

    publicRepos.push({
      name: repo.name,
      description: repo.description || '',
      url: repo.url,
      homepageUrl: repo.homepageUrl || null,
      createdAt: repo.createdAt,
      updatedAt: repo.updatedAt,
      pushedAt: repo.pushedAt,
      isFork: repo.isFork,
      stars: repo.stargazerCount,
      forks: repo.forkCount,
      primaryLanguage: repo.primaryLanguage?.name || null,
      languages: langs,
      topics: (repo.repositoryTopics?.nodes || []).map((t) => t.topic.name),
      defaultBranch: repo.defaultBranchRef?.name || 'main',
      myCommits,
      totalBranchCommits,
      confirmedTools,
      manifestsRead,
    });
  }

  const totalLanguageBytes = Array.from(languageTotals.values()).reduce(
    (sum, item) => sum + item.bytes,
    0
  );
  const languageBreakdown = Array.from(languageTotals.values())
    .sort((a, b) => b.bytes - a.bytes)
    .map((item) => ({
      ...item,
      percentage: totalLanguageBytes
        ? Number(((item.bytes / totalLanguageBytes) * 100).toFixed(1))
        : 0,
    }));

  const cal = ghUser.contributionsCollection.contributionCalendar;

  // Strictly privacy-preserving output: zero private repo names/descriptions/links
  const output = {
    generatedAt: new Date().toISOString(),
    profile: {
      login: user.login,
      name: user.name || 'Alshadh',
      bio: user.bio || '',
      url: user.url,
    },
    totals: {
      publicRepos: ghUser.publicRepos.totalCount,
      privateRepos: ghUser.privateRepos.totalCount,
      totalContributions: cal.totalContributions,
      commitContributions: ghUser.contributionsCollection.totalCommitContributions,
      pullRequestContributions: ghUser.contributionsCollection.totalPullRequestContributions,
      repositoryContributions: ghUser.contributionsCollection.totalRepositoryContributions,
      restrictedContributionsCount:
        ghUser.contributionsCollection.restrictedContributionsCount,
    },
    contributionCalendar: {
      totalContributions: cal.totalContributions,
      weeks: cal.weeks.map((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: day.contributionLevel,
        }))
      ),
    },
    languageBreakdown,
    confirmedRepoTools: Array.from(allConfirmedTools).sort(),
    publicRepos,
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(
    `Wrote ${OUT_PATH}: ${output.totals.publicRepos} public repos, ${output.totals.privateRepos} private (count-only), ${output.totals.totalContributions} contributions`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
