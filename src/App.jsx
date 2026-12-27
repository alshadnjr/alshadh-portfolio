import React, { memo, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useActiveSection, useSmoothScroll } from './lib/motion';
import { SILKS } from './lib/silks';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Telemetry from './components/Telemetry';
import Skills from './components/Skills';
import Contact from './components/Contact';

const SECTION_SILK = { about: 'rose-light', projects: 'violet', telemetry: 'blue-light', skills: 'green' };

// The page re-renders whenever a new section takes over the colour; these only need to when their data changes.
const [AboutM, ProjectsM, TelemetryM, SkillsM] = [About, Projects, Telemetry, Skills].map((c) => memo(c));

export default function App() {
  const [githubData, setGithubData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dye, setDye] = useState('red');
  const active = useActiveSection();
  useSmoothScroll();

  // Links such as /#projects need the sections to exist before they can land.
  useEffect(() => {
    if (loading || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loading]);

  // Dye the page to match whichever section is in view. The visitor's chosen
  // silk opens the page and comes back for the finale.
  useEffect(() => {
    const cloth = SECTION_SILK[active] ?? dye;
    document.documentElement.dataset.silk = cloth;
    const [name, light] = cloth.split('-');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', SILKS[name][light ? 'mist' : 'deep']);
  }, [active, dye]);

  useEffect(() => {
    let active = true;

    async function loadTelemetry() {
      let base = null;
      try {
        const res = await fetch('/data/github.json', { cache: 'no-store' });
        if (res.ok) {
          base = await res.json();
        }
      } catch {
        // Handled by empty state below
      }

      if (active && base) {
        setGithubData(base);
        setLoading(false);
      }

      // Opportunistically refresh public repo metadata from GitHub REST API
      try {
        const liveRes = await fetch(
          'https://api.github.com/users/alshadnjr/repos?sort=updated&per_page=50'
        );
        if (liveRes.ok) {
          const liveRepos = await liveRes.json();
          if (active && Array.isArray(liveRepos)) {
            setGithubData((prev) => {
              const snapshot = prev || { totals: {}, publicRepos: [], languageBreakdown: [] };
              const prevByName = new Map(
                (snapshot.publicRepos || []).map((r) => [r.name, r])
              );
              const merged = liveRepos
                .filter((r) => !r.private)
                .map((r) => {
                  const existing = prevByName.get(r.name);
                  if (existing) {
                    return {
                      ...existing,
                      description: r.description ?? existing.description,
                      updatedAt: r.updated_at || existing.updatedAt,
                      pushedAt: r.pushed_at || existing.pushedAt,
                      stars: r.stargazers_count ?? existing.stars,
                      forks: r.forks_count ?? existing.forks,
                    };
                  }
                  return {
                    name: r.name,
                    description: r.description || '',
                    url: r.html_url,
                    homepageUrl: r.homepage || null,
                    createdAt: r.created_at,
                    updatedAt: r.updated_at,
                    pushedAt: r.pushed_at,
                    isFork: r.fork,
                    stars: r.stargazers_count || 0,
                    forks: r.forks_count || 0,
                    primaryLanguage: r.language || null,
                    languages: r.language
                      ? [{ name: r.language, color: '#A3779D', bytes: 0 }]
                      : [],
                    topics: r.topics || [],
                    defaultBranch: r.default_branch || 'main',
                    myCommits: 0,
                    totalBranchCommits: 0,
                    confirmedTools: [],
                    manifestsRead: [],
                  };
                });

              return {
                ...snapshot,
                totals: {
                  ...snapshot.totals,
                  publicRepos: merged.length,
                },
                publicRepos: merged,
              };
            });
          }
        }
      } catch {
        // Non-blocking: snapshot in /data/github.json stays authoritative
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTelemetry();
    return () => {
      active = false;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main-content">Skip to content</a>
      <div className="backdrop" aria-hidden="true" />
      <Navbar active={active} />
      <main id="main-content">
        <Hero dye={dye} onDye={setDye} />
        <AboutM />
        <ProjectsM githubData={githubData} loading={loading} />
        <TelemetryM githubData={githubData} />
        <SkillsM githubData={githubData} />
        <Contact dye={dye} />
      </main>
    </MotionConfig>
  );
}
