import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Plus, Search } from 'lucide-react';
import { EASE } from '../lib/motion';
import Gallery from './Gallery';
import Headline from './Headline';

const EXCLUDED_PUBLIC_REPOS = new Set(['alshadh-portfolio']);

const REPO_ALIAS = {
  'bipartite-resonance': 'bipartite-resonance (MelodyMap)',
  'minimum-cost-emergency-network': 'minimum-cost-emergency-network (Emergency-Network MST)',
  Feedback_engine: 'Feedback_engine (Team project, my fork)',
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

const OFF_GITHUB_PROJECTS = [
  {
    id: 'tablewatch-ai',
    name: 'TableWatch AI',
    badge: 'No public repo',
    teamProject: false,
    category: 'Computer vision',
    description:
      'Real-time restaurant monitoring pipeline built with computer vision to track table occupancy and service status.',
    languages: ['Python', 'JavaScript'],
    tools: ['YOLOv8', 'OpenCV', 'Flask', 'Socket.IO', 'Chart.js'],
    highlights:
      'Combines object detection inference with live WebSocket telemetry for real-time floor visibility.',
  },
  {
    id: 'avishkar',
    name: 'Avishkar',
    badge: 'No public repo',
    teamProject: true,
    category: 'Team project',
    description:
      'Synthetic-data audit tool built collaboratively with the Avishkar team to inspect dataset quality and anomalies.',
    languages: ['Python'],
    tools: ['pandas', 'matplotlib', 'Streamlit', 'Data Auditing'],
    highlights:
      'Built as a team engineering effort focused on clear diagnostic outputs and collaborative workflows.',
  },
];

function formatDate(iso) {
  if (!iso) return 'Unknown';
  return new Date(iso).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getRepoSummaryCopy(repo) {
  if (REPO_DESCRIPTION_OVERRIDES[repo.name]) {
    return REPO_DESCRIPTION_OVERRIDES[repo.name];
  }
  if (repo.name === 'careeros-ai') {
    return (
      repo.description ||
      'Internship-hunting platform tracking roles across NVIDIA and top AI/tech companies with AI matching and Kanban tracking.'
    );
  }
  if (repo.name === 'skinguard-ai') {
    return (
      repo.description && repo.description !== 'SkinGuard AI'
        ? repo.description
        : 'Full-stack smart wound-healing monitor and skin-lesion screening prototype combining React, Express/MongoDB, and FastAPI PyTorch.'
    );
  }
  if (repo.name === 'alshadnjr') {
    return repo.description || 'The README on my GitHub profile, with animated artwork and live activity.';
  }
  return repo.description || 'Public GitHub repository.';
}

export default function Projects({ githubData, loading }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLang, setActiveLang] = useState('All');
  const [expandedIds, setExpandedIds] = useState({});

  const publicRepos = useMemo(() => {
    const list = [...(githubData?.publicRepos || [])].filter(
      (repo) => !EXCLUDED_PUBLIC_REPOS.has(repo.name)
    );
    return list.sort((a, b) => {
      if (a.name === 'careeros-ai') return -1;
      if (b.name === 'careeros-ai') return 1;
      return new Date(b.pushedAt || b.updatedAt) - new Date(a.pushedAt || a.updatedAt);
    });
  }, [githubData]);

  const filterLanguages = useMemo(() => {
    const langs = new Set();
    publicRepos.forEach((repo) => {
      repo.languages?.forEach((l) => langs.add(l.name));
    });
    OFF_GITHUB_PROJECTS.forEach((p) => p.languages.forEach((l) => langs.add(l)));
    return ['All', ...Array.from(langs)];
  }, [publicRepos]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPublicRepos = useMemo(() => {
    return publicRepos.filter((repo) => {
      const langNames = (repo.languages || []).map((l) => l.name);
      const matchesLang = activeLang === 'All' || langNames.includes(activeLang);
      if (!matchesLang) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        repo.name,
        getRepoSummaryCopy(repo),
        ...langNames,
        ...(repo.confirmedTools || []),
        ...(repo.topics || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [publicRepos, activeLang, normalizedQuery]);

  const filteredOffGithub = useMemo(() => {
    return OFF_GITHUB_PROJECTS.filter((item) => {
      const matchesLang = activeLang === 'All' || item.languages.includes(activeLang);
      if (!matchesLang) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        item.name,
        item.description,
        item.category,
        ...item.languages,
        ...item.tools,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeLang, normalizedQuery]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const privateCount = githubData?.totals?.privateRepos ?? 0;
  const resultCount = filteredPublicRepos.length + filteredOffGithub.length;

  const rows = [
    ...filteredPublicRepos.map((repo) => ({
      id: repo.name,
      name: REPO_ALIAS[repo.name] || repo.name,
      desc: getRepoSummaryCopy(repo),
      langs: (repo.languages || []).slice(0, 3).map((l) => l.name),
      note: formatDate(repo.pushedAt || repo.updatedAt),
      url: repo.url,
      facts: [
        repo.totalBranchCommits !== repo.myCommits
          ? `${repo.myCommits} of ${repo.totalBranchCommits} commits are mine`
          : `${repo.myCommits} commits`,
        repo.stars > 0 && `${repo.stars} ${repo.stars === 1 ? 'star' : 'stars'}`,
        repo.isFork && 'Fork',
      ].filter(Boolean),
      tools: repo.confirmedTools || [],
      detail: repo.manifestsRead?.length ? `Tools found in ${repo.manifestsRead.join(', ')}.` : null,
    })),
    ...filteredOffGithub.map((p) => ({
      id: p.id, name: p.name, desc: p.description, langs: p.languages, note: p.badge,
      facts: [p.category], tools: p.tools, detail: p.highlights,
    })),
  ];

  return (
    <section id="projects" className="section projects" data-section aria-labelledby="projects-heading">
      <Headline id="projects-heading" lines={['Selected', 'projects']} />
      <Gallery />

      <div className="index">
        <div className="index-head">
          <h3>Every project</h3>
          <p>My public repositories, loaded live from GitHub, plus two builds without a public repo.</p>
        </div>

        <div className="search">
          <Search size={22} aria-hidden="true" />
          <label htmlFor="project-search" className="sr-only">Search projects by name, language or tool</label>
          <input id="project-search" type="search" placeholder="Name, language or tool" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>

        <div className="filters" role="group" aria-label="Filter projects by language">
          {filterLanguages.map((lang) => (
            <button key={lang} type="button" aria-pressed={activeLang === lang} onClick={() => setActiveLang(lang)}>
              {activeLang === lang && <motion.span layoutId="filter" className="filter-fill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span>{lang}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">{loading && !publicRepos.length ? 'Loading projects' : `${resultCount} projects shown`}</p>

        {loading && !publicRepos.length ? (
          <p className="index-empty">Loading projects from GitHub…</p>
        ) : rows.length ? (
          <ul className="rows">
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map((row) => {
                const open = Boolean(expandedIds[row.id]);
                return (
                  <motion.li key={row.id} layout="position" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className={`row${open ? ' open' : ''}`}>
                    <div className="row-main">
                      <h4>{row.name}</h4>
                      <p className="row-desc">{row.desc}</p>
                      <p className="row-side"><span>{row.langs.join(', ') || 'Markdown'}</span><span>{row.note}</span></p>
                      <div className="row-actions">
                        <button type="button" aria-expanded={open} aria-controls={`details-${row.id}`} onClick={() => toggleExpand(row.id)}>
                          <Plus size={22} aria-hidden="true" /><span className="sr-only">{open ? 'Hide' : 'Show'} details for {row.name}</span>
                        </button>
                        {row.url && <a href={row.url} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={22} aria-hidden="true" /><span className="sr-only">{row.name} on GitHub</span></a>}
                      </div>
                    </div>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div id={`details-${row.id}`} className="row-detail" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                          <div>
                            <p>{row.facts.join('. ')}.{row.detail ? ` ${row.detail}` : ''}</p>
                            {row.tools.length > 0 && <ul className="plain-list">{row.tools.map((t) => <li key={t}>{t}</li>)}</ul>}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="index-empty">
            <p>Nothing matches{searchQuery ? ` “${searchQuery}”` : ''}{activeLang !== 'All' ? ` in ${activeLang}` : ''}.</p>
            <button type="button" className="btn" onClick={() => { setSearchQuery(''); setActiveLang('All'); }}>Show all projects</button>
          </div>
        )}

        {privateCount > 0 && (
          <p className="private-note">
            {privateCount === 1 ? 'One private repository counts' : `${privateCount} private repositories count`} toward my activity totals. Names and code stay private.
          </p>
        )}
      </div>
    </section>
  );
}
