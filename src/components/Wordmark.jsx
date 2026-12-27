import React from 'react';

/** ALSHADH drawn as single-stroke letters; s is the stroke width. */
export function letters(w, h, s) {
  const a = s / 2, x = w - a, t = a, b = h - a, m = h / 2, r = Math.min(s * 0.85, (w - s) / 2);
  const q = Math.min(r, (m - t) / 2);
  const A = [`M${a} ${h}V${t + r}Q${a} ${t} ${a + r} ${t}H${x - r}Q${x} ${t} ${x} ${t + r}V${h}`, `M${a} ${m + s * 0.35}H${x}`];
  const H = [`M${a} 0V${h}`, `M${x} 0V${h}`, `M${a} ${m}H${x}`];
  const L = [`M${a} 0V${b - r}Q${a} ${b} ${a + r} ${b}H${w}`];
  const S = [`M${w} ${t}H${a + q}Q${a} ${t} ${a} ${t + q}V${m - q}Q${a} ${m} ${a + q} ${m}H${x - q}Q${x} ${m} ${x} ${m + q}V${b - q}Q${x} ${b} ${x - q} ${b}H0`];
  const D = [`M${a} 0V${h}`, `M0 ${t}H${x - r}Q${x} ${t} ${x} ${t + r}V${b - r}Q${x} ${b} ${x - r} ${b}H0`];
  return [A, L, S, H, A, D, H];
}

const W = 832, GAP = 13, LW = (W - 6 * GAP) / 7;

export default function Wordmark({ tall }) {
  const h = tall ? 440 : 176, s = 37;
  return (
    <svg className="wordmark" viewBox={`0 0 ${W} ${h}`} aria-hidden="true" focusable="false">
      {letters(LW, h, s).map((paths, i) => (
        <g key={i} transform={`translate(${i * (LW + GAP)} 0)`}>
          <g className="wm-letter">
            {paths.map((d, j) => <path key={`b${j}`} className="wm-body" pathLength="1" d={d} strokeWidth={s} />)}
            {paths.map((d, j) => <path key={`g${j}`} className="wm-groove" d={d} />)}
            {paths.map((d, j) => <path key={`r${j}`} className="wm-run" pathLength="100" d={d} style={{ animationDelay: `${2.2 + i * 0.4 + j * 0.2}s` }} />)}
          </g>
        </g>
      ))}
    </svg>
  );
}
