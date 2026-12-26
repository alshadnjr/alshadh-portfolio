import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GitBranch,
  Lock,
  Search,
  Star,
  Users,
} from 'lucide-react';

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
    category: 'Computer Vision · Real-Time',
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
    category: 'Team Project · Data Auditing',
    description:
      'Synthetic-data audit tool built collaboratively with the Avishkar team to inspect dataset quality and anomalies.',
    languages: ['Python'],
    tools: ['pandas', 'matplotlib', 'Streamlit', 'Data Auditing'],
    highlights:
      'Built as a team engineering effort focused on clear diagnostic outputs and collaborative workflows.',
  },
];

function formatDate(iso) {
  if (!iso) return 'N/A';
  return new Date(iso).toLocaleDateString('en-US', {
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
    return repo.description || 'GitHub profile README repository with Obsidian Telemetry header.';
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

  return (
    <section
      id="projects"
      className="section-shell surface-alt"
      aria-labelledby="projects-heading"
    >
      <div className="section-inner">
        <div className="section-header">
          <div>
            <div className="section-kicker">02 // Repository Matrix &amp; Builds</div>
            <h2 id="projects-heading" className="section-title">
              Shipped Public Repos &amp; Selected Systems
            </h2>
          </div>
          <p className="section-subtitle">
            Public repositories loaded dynamically from GitHub data, alongside local/hackathon
            builds without public repos.
          </p>
        </div>

        <div className="projects-toolbar">
          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <label htmlFor="project-search" className="sr-only">
              Search projects by name, description, language, or tool
            </label>
            <input
              id="project-search"
              type="search"
              className="search-input"
              placeholder="Search repos, languages, or tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Filter projects by language">
            {filterLanguages.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`filter-pill${activeLang === lang ? ' active' : ''}`}
                aria-pressed={activeLang === lang}
                onClick={() => setActiveLang(lang)}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {loading && !publicRepos.length ? (
          <div className="card-panel mono-label" role="status" aria-live="polite">
            SYNCING PUBLIC REPOSITORIES FROM GITHUB TELEMETRY...
          </div>
        ) : filteredPublicRepos.length > 0 ? (
          <div className="bento-grid">
            {filteredPublicRepos.map((repo) => {
              const isFeatured = repo.name === 'careeros-ai';
              const isExpanded = Boolean(expandedIds[repo.name]);
              const commitLabel =
                repo.totalBranchCommits !== repo.myCommits
                  ? `${repo.myCommits} authored (${repo.totalBranchCommits} branch total)`
                  : `${repo.myCommits} commits`;

              return (
                <motion.article
                  key={repo.name}
                  layout="position"
                  className={`project-card${isFeatured ? ' featured' : ''}`}
                >
                  <div>
                    <div className="project-card-top">
                      <div>
                        <span className="mono-label">
                          {isFeatured
                            ? 'FEATURED // FULL-STACK PLATFORM'
                            : repo.isFork
                            ? 'PUBLIC REPO · FORK'
                            : 'PUBLIC REPO'}
                        </span>
                        <h3 className="project-title">{REPO_ALIAS[repo.name] || repo.name}</h3>
                      </div>
                      <div className="tag-row">
                        {isFeatured && <span className="tech-chip accent">Featured</span>}
                        <span className="tech-chip" title="Updated date">
                          Updated {formatDate(repo.pushedAt || repo.updatedAt)}
                        </span>
                      </div>
                    </div>

                    <p className="project-desc" style={{ marginTop: 12 }}>
                      {getRepoSummaryCopy(repo)}
                    </p>

                    {repo.languages?.length > 0 && (
                      <div className="tag-row" style={{ marginTop: 14 }}>
                        {repo.languages.map((lang) => (
                          <span key={lang.name} className="tech-chip">
                            <span
                              className="lang-dot"
                              style={{ backgroundColor: lang.color }}
                              aria-hidden="true"
                            />
                            {lang.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="project-meta-row">
                      <span className="mono-label" style={{ display: 'inline-flex', gap: 12 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <GitBranch size={13} aria-hidden="true" />
                          {commitLabel}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <Star size={13} aria-hidden="true" />
                          {repo.stars}
                        </span>
                      </span>

                      <div className="project-actions">
                        <button
                          type="button"
                          className="repo-action-btn"
                          aria-expanded={isExpanded}
                          aria-controls={`details-${repo.name}`}
                          onClick={() => toggleExpand(repo.name)}
                        >
                          {isExpanded ? 'Less' : 'Inspect stack'}
                          {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="repo-action-btn primary"
                        >
                          GitHub <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          id={`details-${repo.name}`}
                          className="project-drawer"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                        >
                          <div>
                            <div className="mono-label" style={{ marginBottom: 8 }}>
                              Verified Manifest Tools ({repo.manifestsRead?.join(', ') || 'Repo metadata'})
                            </div>
                            {repo.confirmedTools?.length > 0 ? (
                              <div className="tag-row">
                                {repo.confirmedTools.map((tool) => (
                                  <span key={tool} className="tech-chip accent">
                                    {tool}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="about-body" style={{ fontSize: '0.86rem' }}>
                                Profile markdown &amp; SVG repository.
                              </span>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="card-panel">
            <p className="about-body">
              No public repositories match &ldquo;{searchQuery}&rdquo; under filter{' '}
              <strong>{activeLang}</strong>.
            </p>
            <button
              type="button"
              className="repo-action-btn primary"
              style={{ marginTop: 12 }}
              onClick={() => {
                setSearchQuery('');
                setActiveLang('All');
              }}
            >
              Reset filters
            </button>
          </div>
        )}

        <div className="sub-heading-row">
          <div>
            <span className="mono-label">NON-PUBLIC CODEBASE BUILDS</span>
            <h3 className="sub-heading-title">Selected Projects Without Public GitHub Repos</h3>
          </div>
          <span className="tech-chip warn">No public repo links</span>
        </div>

        <div className="bento-grid">
          {filteredOffGithub.map((project) => {
            const isExpanded = Boolean(expandedIds[project.id]);
            return (
              <motion.article
                key={project.id}
                layout="position"
                className="project-card"
              >
                <div>
                  <div className="project-card-top">
                    <div>
                      <span className="mono-label">{project.category}</span>
                      <h4 className="project-title" style={{ fontSize: '1.3rem' }}>
                        {project.name}
                      </h4>
                    </div>
                    <div className="tag-row">
                      {project.teamProject && (
                        <span className="tech-chip accent">
                          <Users size={12} aria-hidden="true" />
                          Team Project
                        </span>
                      )}
                      <span className="tech-chip warn">{project.badge}</span>
                    </div>
                  </div>

                  <p className="project-desc" style={{ marginTop: 12 }}>
                    {project.description}
                  </p>

                  <div className="tag-row" style={{ marginTop: 14 }}>
                    {project.tools.map((tool) => (
                      <span key={tool} className="tech-chip">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="project-meta-row">
                    <span className="mono-label">STATUS // {project.badge.toUpperCase()}</span>
                    <button
                      type="button"
                      className="repo-action-btn"
                      aria-expanded={isExpanded}
                      aria-controls={`details-${project.id}`}
                      onClick={() => toggleExpand(project.id)}
                    >
                      {isExpanded ? 'Less' : 'Architecture note'}
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`details-${project.id}`}
                        className="project-drawer"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        <p className="about-body" style={{ fontSize: '0.9rem' }}>
                          {project.highlights}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="private-summary-banner" aria-label="Private repositories summary">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(182, 255, 59, 0.08)',
                border: '1px solid rgba(182, 255, 59, 0.24)',
                color: '#B6FF3B',
                flexShrink: 0,
              }}
            >
              <Lock size={18} aria-hidden="true" />
            </div>
            <div>
              <div className="mono-label">PRIVACY GUARDRAIL // TOTALS ONLY</div>
              <div style={{ color: '#F3F5F7', fontWeight: 600, marginTop: 2 }}>
                {String(privateCount).padStart(2, '0')} Private Repositories tracked in GitHub
                activity totals
              </div>
            </div>
          </div>
          <span className="mono-label">
            NAMES · DESCRIPTIONS · CODE · LINKS WITHHELD
          </span>
        </div>
      </div>
    </section>
  );
}
