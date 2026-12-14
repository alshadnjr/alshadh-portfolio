import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

function levelClass(level) {
  switch (level) {
    case 'FIRST_QUARTILE':
      return 'lvl-1';
    case 'SECOND_QUARTILE':
      return 'lvl-2';
    case 'THIRD_QUARTILE':
      return 'lvl-3';
    case 'FOURTH_QUARTILE':
      return 'lvl-4';
    default:
      return '';
  }
}

export default function Telemetry({ githubData }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const totals = githubData?.totals || {
    publicRepos: 0,
    privateRepos: 0,
    totalContributions: 0,
    commitContributions: 0,
    pullRequestContributions: 0,
    repositoryContributions: 0,
  };

  const weeks = githubData?.contributionCalendar?.weeks || [];
  const languages = githubData?.languageBreakdown || [];

  const commitRows = useMemo(() => {
    const repos = githubData?.publicRepos || [];
    const maxMine = Math.max(1, ...repos.map((r) => r.myCommits || 0));
    return repos.map((repo) => ({
      name: repo.name,
      myCommits: repo.myCommits || 0,
      totalBranchCommits: repo.totalBranchCommits || 0,
      isFork: Boolean(repo.isFork),
      ratio: (repo.myCommits || 0) / maxMine,
    }));
  }, [githubData]);

  const syncedDate = githubData?.generatedAt
    ? new Date(githubData.generatedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Pending';

  return (
    <section
      id="telemetry"
      className="section-shell"
      aria-labelledby="telemetry-heading"
    >
      <div className="section-inner">
        <div className="section-header">
          <div>
            <div className="section-kicker">03 // Verified GitHub Telemetry</div>
            <h2 id="telemetry-heading" className="section-title">
              Activity Heatmap, Authored Commits &amp; Language Split
            </h2>
          </div>
          <p className="section-subtitle">
            Refreshed daily via GitHub Actions. Team &amp; forked repositories strictly count only
            commits authored by <code>@alshadnjr</code>.
          </p>
        </div>

        <div className="telemetry-stats-row">
          <div className="stat-tile">
            <span className="mono-label">YEARLY CONTRIBUTIONS</span>
            <div className="stat-value lime">{totals.totalContributions}</div>
          </div>
          <div className="stat-tile">
            <span className="mono-label">COMMIT CONTRIBUTIONS</span>
            <div className="stat-value">{totals.commitContributions}</div>
          </div>
          <div className="stat-tile">
            <span className="mono-label">PUBLIC / PRIVATE REPOS</span>
            <div className="stat-value">
              {totals.publicRepos}{' '}
              <span style={{ fontSize: '0.95rem', color: '#8B95A5', fontWeight: 500 }}>
                / {totals.privateRepos} private
              </span>
            </div>
          </div>
          <div className="stat-tile">
            <span className="mono-label">LAST DAILY SYNC</span>
            <div className="stat-value" style={{ fontSize: '1.25rem', marginTop: 14 }}>
              {syncedDate}
            </div>
          </div>
        </div>

        <motion.div
          className="card-panel"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div>
              <span className="mono-label">CONTRIBUTION CALENDAR // PAST 52 WEEKS</span>
              <h3
                style={{
                  margin: '6px 0 0',
                  fontFamily: "var(--font-display, 'Space Grotesk', sans-serif)",
                  color: '#F3F5F7',
                }}
              >
                {totals.totalContributions} Total Contributions
              </h3>
            </div>
            <div className="mono-label" aria-live="polite">
              {hoveredDay
                ? `${hoveredDay.date} · ${hoveredDay.count} contribution${
                    hoveredDay.count === 1 ? '' : 's'
                  }`
                : 'Hover or focus a cell to inspect day count'}
            </div>
          </div>

          <div className="heatmap-wrap">
            <div className="heatmap-grid" role="grid" aria-label="GitHub 52-week contribution heatmap">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="heatmap-week" role="row">
                  {week.map((day) => (
                    <button
                      key={day.date}
                      type="button"
                      className={`heatmap-cell ${levelClass(day.level)}`}
                      aria-label={`${day.date}: ${day.count} contributions`}
                      onMouseEnter={() => setHoveredDay(day)}
                      onFocus={() => setHoveredDay(day)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="telemetry-panels">
          <motion.div
            className="card-panel"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
          >
            <span className="mono-label">AUTHORED COMMITS // MY COMMITS ONLY</span>
            <h3
              style={{
                margin: '6px 0 4px',
                fontFamily: "var(--font-display, 'Space Grotesk', sans-serif)",
                color: '#F3F5F7',
              }}
            >
              My Commits per Public Repo
            </h3>
            <p className="about-body" style={{ fontSize: '0.86rem' }}>
              Filtered by GitHub author identity on each default branch so upstream or teammate
              commits are excluded.
            </p>

            <div className="commit-bars">
              {commitRows.map((row, idx) => (
                <div key={row.name}>
                  <div className="commit-row-top">
                    <span style={{ color: '#F3F5F7', fontWeight: 500 }}>{row.name}</span>
                    <span className="mono-label" style={{ color: row.myCommits ? '#B6FF3B' : '#8B95A5' }}>
                      {row.myCommits} mine
                      {row.totalBranchCommits !== row.myCommits
                        ? ` / ${row.totalBranchCommits} ${row.isFork ? 'upstream' : 'branch'}`
                        : ''}
                    </span>
                  </div>
                  <div className="commit-track">
                    <motion.div
                      className="commit-fill"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: row.ratio }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.55, delay: idx * 0.06 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="card-panel"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
          >
            <span className="mono-label">BYTE-WEIGHTED LANGUAGE SHARE</span>
            <h3
              style={{
                margin: '6px 0 4px',
                fontFamily: "var(--font-display, 'Space Grotesk', sans-serif)",
                color: '#F3F5F7',
              }}
            >
              Measured Repository Languages
            </h3>
            <p className="about-body" style={{ fontSize: '0.86rem' }}>
              Calculated directly from GitHub linguist byte totals across public repositories.
            </p>

            <motion.div
              className="lang-stacked-bar"
              initial={{ opacity: 0, scaleX: 0.2 }}
              whileInView={{ opacity: 1, scaleX: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              style={{ transformOrigin: 'left center' }}
              role="img"
              aria-label="Language distribution bar"
            >
              {languages.map((lang) => (
                <div
                  key={lang.name}
                  title={`${lang.name}: ${lang.percentage}%`}
                  style={{
                    width: `${Math.max(lang.percentage, 0.8)}%`,
                    backgroundColor: lang.color,
                  }}
                />
              ))}
            </motion.div>

            <div className="lang-legend">
              {languages.map((lang) => (
                <div key={lang.name} className="lang-legend-item">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span
                      className="lang-dot"
                      style={{ backgroundColor: lang.color }}
                      aria-hidden="true"
                    />
                    {lang.name}
                  </span>
                  <span className="mono-label">{lang.percentage}%</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
