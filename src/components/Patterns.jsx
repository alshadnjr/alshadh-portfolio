import React from 'react';

// Abstract fabrics for the project cards. a is the loud thread, b the quiet one.
// Layers .p1 and .p2 drift with the pointer (or scroll, on touch) for depth.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const W = 400, H = 300;

function threads({ period, top, lines, gap, amp, twist, phase = 0, seg = 10 }) {
  let d = '';
  const w = (2 * Math.PI) / period, s = period / seg, t = s / 3, r = (v) => Math.round(v * 10) / 10;
  for (let i = 0; i < lines; i++) {
    const a = amp * (0.55 + 0.45 * Math.sin(i * twist * 1.7 + phase)), ph = i * twist + phase;
    const y = (x) => top + i * gap + a * (Math.sin(w * x + ph) + 0.42 * Math.sin(2 * w * x + ph * 1.6));
    const dy = (x) => a * w * (Math.cos(w * x + ph) + 0.84 * Math.cos(2 * w * x + ph * 1.6));
    d += `M0 ${r(y(0))}`;
    for (let k = 0; k < seg; k++) {
      const x0 = k * s, x1 = x0 + s;
      d += `C${r(x0 + t)} ${r(y(x0) + dy(x0) * t)} ${r(x1 - t)} ${r(y(x1) - dy(x1) * t)} ${r(x1)} ${r(y(x1))}`;
    }
  }
  return d;
}
const DRAPE_A = threads({ period: 400, top: 20, lines: 30, gap: 9, amp: 40, twist: 0.15 });
const DRAPE_B = threads({ period: 300, top: 14, lines: 30, gap: 9.6, amp: 34, twist: 0.18, phase: 1.8 });

/** One sheet of a fabric. Each is its own <svg> so the GPU can move it without repainting. */
function Sheet({ depth, loop, children, ...svg }) {
  return (
    <div className={`sheet ${depth}`}>
      <svg className={loop} viewBox={`0 0 ${W} ${H}`} fill="none" focusable="false" {...svg}>{children}</svg>
    </div>
  );
}

const FABRICS = {
  moire: ({ a, b }) => (
    <>
      <Sheet depth="p1" loop="moire-1" stroke={a} strokeWidth="2.4">{range(38, (i) => <circle key={i} cx="180" cy="140" r={6 + i * 9.5} />)}</Sheet>
      <Sheet depth="p2" loop="moire-2" stroke={b} strokeWidth="2.4">{range(38, (i) => <circle key={i} cx="226" cy="158" r={6 + i * 9.9} />)}</Sheet>
    </>
  ),
  drape: ({ a, b }) => (
    <>
      <Sheet depth="p2" loop="drape-2" stroke={b} strokeWidth="1.8">{[-2, -1, 0, 1].map((k) => <path key={k} d={DRAPE_B} transform={`translate(${k * 300} 0)`} />)}</Sheet>
      <Sheet depth="p1" loop="drape-1" stroke={a} strokeWidth="1.8">{[-1, 0, 1, 2].map((k) => <path key={k} d={DRAPE_A} transform={`translate(${k * 400} 0)`} />)}</Sheet>
    </>
  ),
  pleats: ({ a, b }) => (
    <Sheet depth="p1">
      {range(26, (i) => <rect key={i} className="pleat" style={{ animationDelay: `${-i * 0.42}s` }} x={i * 20 - 60} y="-30" width="18.5" height={H + 60} fill={i % 4 === 3 ? b : a} />)}
    </Sheet>
  ),
  spool: ({ a, b }) => (
    <>
      <Sheet depth="p1" loop="spool-1" stroke={a} strokeWidth="1.8">{range(30, (i) => <ellipse key={i} cx="200" cy="150" rx="270" ry="74" transform={`rotate(${i * 6} 200 150)`} />)}</Sheet>
      <Sheet depth="p2" loop="spool-2" stroke={b} strokeWidth="1.8">{range(18, (i) => <ellipse key={i} cx="200" cy="150" rx="140" ry="36" transform={`rotate(${i * 10} 200 150)`} />)}</Sheet>
    </>
  ),
  weave: ({ a, b, bg }) => {
    const c = 50, r = 34, o = (c - r) / 2;
    return (
      <>
        <Sheet depth="p1">
          {range(8, (y) => <path key={`h${y}`} d={`M-60 ${(y - 1) * c + 25}H460`} stroke={a} strokeWidth={r} />)}
          {range(10, (x) => <g key={`v${x}`}><path d={`M${(x - 1) * c + 25} -60V360`} stroke={bg} strokeWidth={r + 7} /><path d={`M${(x - 1) * c + 25} -60V360`} stroke={b} strokeWidth={r} /></g>)}
          {range(80, (i) => { const x = i % 10, y = Math.floor(i / 10); return (x + y) % 2 ? <rect key={i} x={(x - 1) * c + o - 9} y={(y - 1) * c + o} width={r + 18} height={r} fill={a} /> : null; })}
        </Sheet>
        <Sheet depth="p2" loop="weave-shine" stroke="#fff" strokeWidth="26" opacity="0.16">{range(4, (i) => <path key={i} d={`M${i * 200 - 260} -40l180 380`} />)}</Sheet>
      </>
    );
  },
  twill: ({ a, b }) => (
    <>
      <Sheet depth="p1" loop="twill-1" stroke={a} strokeWidth="9">{range(22, (i) => <path key={i} d={`M${i * 40 - 420} 340l380 -380`} />)}</Sheet>
      <Sheet depth="p2" loop="twill-2" stroke={b} strokeWidth="2.6">{range(66, (i) => <path key={i} d={`M${i * 12 - 330} -40l317 380`} />)}</Sheet>
    </>
  ),
  chevron: ({ a, b }) => (
    <Sheet depth="p1" loop="chevron" strokeWidth="9">
      {range(20, (i) => <path key={i} stroke={i % 5 === 2 ? b : a} d={`M-60 ${i * 24 - 40}${range(20, (k) => `l30 ${k % 2 ? -30 : 30}`).join('')}`} />)}
    </Sheet>
  ),
  // Neat rows of thread, with one that has come loose and gets pulled straight.
  snag: ({ a, b }) => (
    <>
      <Sheet depth="p2" loop="snag-rows" stroke={b} strokeWidth="4">{range(27, (i) => i !== 13 && <path key={i} strokeDasharray="34 6" d={`M${-120 - (i * 17) % 40} ${i * 14 - 32}H520`} />)}</Sheet>
      <Sheet depth="p1" stroke={a} strokeWidth="7" strokeLinecap="round"><path className="snag-loose" vectorEffect="non-scaling-stroke" d="M-120 150H172C198 150 184 76 210 76S226 224 248 224S240 150 266 150H520" /></Sheet>
    </>
  ),
  // Each seam is sewn, unpicked back the way it came, then sewn again.
  stitch: ({ a, b, bg }) => (
    <Sheet depth="p1">
      {range(13, (i) => {
        const y = i * 28 - 18;
        return (
          <g key={i}>
            <path d={`M${i % 2 * 16 - 80} ${y}H480`} stroke={a} strokeWidth="8" strokeLinecap="round" strokeDasharray="18 16" />
            <rect className="unpick" style={{ animationDelay: `${-i * 0.45}s` }} x="500" y={y - 6} width="600" height="12" fill={bg} />
            <path d={`M-80 ${y + 14}H480`} stroke={b} strokeWidth="1.8" strokeDasharray="3 7" />
          </g>
        );
      })}
    </Sheet>
  ),
  // The same cloth twice, before and after. One thread doesn't match.
  pair: ({ a, b }) => (
    <Sheet depth="p1">
      {[20, 150, 280].map((y, row) => (
        <g key={y}>
          {range(28, (i) => {
            const h = 52 + 32 * Math.sin(i * 0.62) + 20 * Math.sin(i * 1.7), odd = i === 15;
            return <rect key={i} className={odd && row === 2 ? 'odd' : undefined} x={i * 20 - 80} y={y - h} width="10" height={h} fill={odd ? a : b} />;
          })}
          <path d={`M-80 ${y + 5}H480`} stroke={a} strokeWidth="2.4" strokeDasharray="4 5" />
        </g>
      ))}
    </Sheet>
  ),
  // Two sets of warp threads trade places while the shuttle runs between them.
  loom: ({ a, b, bg }) => {
    const warp = (x0, y) => range(28, (i) => <g key={i}><path d={`M${i * 20 + x0 - 80} -80V380`} stroke={b} strokeWidth="3" /><circle cx={i * 20 + x0 - 80} cy={y} r="4.5" fill={b} /></g>);
    return (
      <>
        <Sheet depth="p1" stroke={a} strokeWidth="5">{range(18, (i) => <path key={i} d={`M-80 ${204 + i * 9}H480`} />)}</Sheet>
        <Sheet depth="p1" loop="loom-1">{warp(5, 62)}</Sheet>
        <Sheet depth="p1" loop="shuttle"><path d="M140 146Q160 126 204 126T268 146Q248 166 204 166T140 146z" fill={a} /><rect x="176" y="138" width="56" height="16" rx="8" fill={bg} /></Sheet>
        <Sheet depth="p1" loop="loom-2">{warp(15, 82)}</Sheet>
      </>
    );
  },
  // Conductive thread sewn like a wiring diagram, with current running through it.
  circuit: ({ a, b }) => {
    const live = ['M-80 60H90V120H200V60H480', 'M-80 220H60V170H150V220H260V110H330V170H480'];
    const quiet = ['M200 60V-60', 'M260 220V360', 'M330 110V-60', 'M90 120V360', 'M330 170V360', 'M-80 10H40V-60', 'M-80 280H150V360', 'M400 -60V10H480', 'M290 360V270H480'];
    return (
      <Sheet depth="p1" strokeWidth="6" strokeLinejoin="round">
        {[...quiet, ...live].map((d) => <path key={d} d={d} stroke={b} />)}
        {live.map((d) => <path key={d} className="current" d={d} stroke={a} strokeLinecap="round" strokeDasharray="38 92" />)}
        {[[90, 120], [200, 60], [260, 220], [330, 110], [330, 170]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9" fill={a} />)}
      </Sheet>
    );
  },
  // A bundle of threads with a belt round it that tightens, one notch at a time.
  cinch: ({ a, b }) => (
    <Sheet depth="p1" strokeWidth="5">
      {range(35, (i) => {
        const x = 200 + (i - 17) * 17, m = 200 + (i - 17) * 7.14;
        return <path key={i} className="cinch" style={{ transformOrigin: `${x}px 150px` }} stroke={i % 4 === 1 ? a : b} vectorEffect="non-scaling-stroke" d={`M${x} -60C${x} 70 ${m} 60 ${m} 150S${x} 230 ${x} 360`} />;
      })}
      <rect className="belt" x="-100" y="136" width="600" height="28" fill={a} />
    </Sheet>
  ),
};

export default React.memo(function Pattern({ kind, ...colours }) {
  const Fabric = FABRICS[kind];
  return <div className="pattern" aria-hidden="true"><Fabric {...colours} /></div>;
});
