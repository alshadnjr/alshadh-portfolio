import React, { useEffect, useMemo, useRef, useState } from 'react';
import Headline from './Headline';

const LEVELS = { FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const longDate = (d) => new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function Heatmap({ weeks, days }) {
  const wrap = useRef(null);
  const [picked, setPicked] = useState(null);
  const current = picked ?? days.length - 1;
  const day = days[current];

  // Phones open on the most recent weeks.
  useEffect(() => { if (wrap.current) wrap.current.scrollLeft = wrap.current.scrollWidth; }, [days.length]);

  const onKeyDown = (e) => {
    const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(days.length - 1, current + step));
    setPicked(next);
    wrap.current.querySelector(`[data-i="${next}"]`)?.focus();
  };

  let i = -1;
  return (
    <div className="heat">
      <div className="heat-head">
        <h3>The past year, day by day</h3>
        <p aria-live="polite"><b>{day.count}</b> {day.count === 1 ? 'contribution' : 'contributions'} on {longDate(day.date)}</p>
      </div>
      <div ref={wrap} className="heat-scroll" onKeyDown={onKeyDown}>
        <div className="heat-grid" role="group" aria-label="Contributions per day. Use the arrow keys to move between days.">
          {weeks.map((week, w) => (
            <div key={w} className="heat-week">
              {week.map((d) => {
                i += 1;
                const at = i;
                return (
                  <button key={d.date} type="button" data-i={at} className={`cell l${LEVELS[d.level] ?? 0}${at === current ? ' picked' : ''}`} tabIndex={at === current ? 0 : -1}
                    aria-label={`${d.count} on ${longDate(d.date)}`} onPointerEnter={() => setPicked(at)} onFocus={() => setPicked(at)} onClick={() => setPicked(at)} />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Bars({ title, note, rows }) {
  return (
    <div className="bars">
      <h3>{title}</h3>
      <p>{note}</p>
      <ul>
        {rows.map((r) => (
          <li key={r.name}>
            <span className="bar-name">{r.name}</span>
            <span className="bar-value">{r.value}</span>
            <span className="bar-track" aria-hidden="true">
              <i style={{ transform: `scaleX(${r.ratio})` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Telemetry({ githubData }) {
  const totals = githubData?.totals ?? {};
  const weeks = githubData?.contributionCalendar?.weeks || [];
  const days = weeks.flat();
  const languages = githubData?.languageBreakdown || [];

  const commitRows = useMemo(() => {
    const repos = [...(githubData?.publicRepos || [])].filter((r) => r.myCommits > 0).sort((a, b) => b.myCommits - a.myCommits);
    const max = Math.max(1, ...repos.map((r) => r.myCommits));
    return repos.map((r) => ({
      name: r.name, ratio: r.myCommits / max,
      value: r.totalBranchCommits > r.myCommits ? `${r.myCommits} of ${r.totalBranchCommits}` : r.myCommits,
    }));
  }, [githubData]);

  const maxShare = Math.max(1, ...languages.map((l) => l.percentage));

  return (
    <section id="telemetry" className="section activity" data-section aria-labelledby="telemetry-heading">
      <Headline id="telemetry-heading" lines={['Live from', 'GitHub']} />

      <dl className="stats">
        <div><dd>{(totals.totalContributions ?? 0).toLocaleString('en-US')}</dd><dt>contributions in the past year</dt></div>
        <div><dd>{(totals.commitContributions ?? 0).toLocaleString('en-US')}</dd><dt>commits</dt></div>
        <div><dd>{(totals.publicRepos ?? 0).toLocaleString('en-US')}</dd><dt>public repositories</dt></div>
      </dl>

      {days.length > 0 && <Heatmap weeks={weeks} days={days} />}

      <div className="bars-pair">
        <Bars title="Commits by project" note="Only commits I wrote, including in team projects and forks." rows={commitRows} />
        <Bars title="Languages" note="Measured by code size across my public repositories." rows={languages.map((l) => ({ name: l.name, value: l.percentage < 0.1 ? 'under 0.1%' : `${l.percentage}%`, ratio: l.percentage / maxShare }))} />
      </div>
      {githubData?.generatedAt && <p className="synced">Activity last synced on {longDate(githubData.generatedAt)}.</p>}
    </section>
  );
}
