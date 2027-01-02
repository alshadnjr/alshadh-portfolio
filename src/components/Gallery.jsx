import React, { useLayoutEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { gsap, MOTION_OK, ScrollTrigger, scrollToY, useOnScreen } from '../lib/motion';
import { SILKS } from '../lib/silks';
import Pattern from './Patterns';

const { red, rose, violet, blue, green } = SILKS;
const FEATURED = [
  { repo: 'replaylab-ai', name: 'Replaylab AI', desc: 'Shows you where an AI agent went wrong, helps you fix that step, and turns the fix into a test that runs in CI.', live: 'https://alshadnjr.github.io/replaylab-ai/', kind: 'moire', bg: red.strong, ink: red.mist, a: red.mist, b: red.deep },
  { repo: 'pii-shield', name: 'PII Shield', desc: 'Hides emails, phone numbers, PAN and Aadhaar before a prompt reaches an AI model, then puts them back in the reply.', live: 'https://alshadnjr.github.io/pii-shield/', kind: 'drape', bg: blue.mist, ink: blue.deep, a: blue.strong, b: blue.soft },
  { repo: 'safar-mvp', name: 'SAFAR', desc: 'A trip planner for India that rearranges your day when it rains. Team project for Smart India Hackathon 2026.', live: 'https://safar-mvp-ivory.vercel.app', kind: 'pleats', bg: green.deep, ink: green.mist, a: green.strong, b: green.soft },
  { repo: 'tidelint', name: 'Tidelint', desc: 'A self-hosted toolbox for cleaning, deduplicating, converting and masking CSV, Excel and JSON files.', kind: 'spool', bg: violet.strong, ink: violet.mist, a: violet.mist, b: violet.deep },
  { repo: 'llm-bug-hunt', name: 'LLM Bug Hunt', desc: 'Small AI apps, broken on purpose. Find the bug, fix it, and run the tests to prove it.', live: 'https://alshadnjr.github.io/llm-bug-hunt/', kind: 'snag', bg: violet.mist, ink: violet.deep, a: violet.strong, b: violet.soft },
  { repo: 'undomino', name: 'Undomino', desc: 'An undo button for AI agents. See what they are about to change in Postgres or your files, approve it, and take it back.', live: 'https://alshadnjr.github.io/undomino/', kind: 'stitch', bg: green.strong, ink: green.mist, a: green.mist, b: green.soft },
  { repo: 'paritylens', name: 'ParityLens', desc: 'Runs the old and new version of your Python on the same inputs, then shows the simplest one where they differ.', live: 'https://alshadnjr.github.io/paritylens/', kind: 'pair', bg: rose.strong, ink: rose.mist, a: rose.mist, b: rose.soft },
  { repo: 'living-factory', name: 'Living Factory', desc: 'A 3D factory you can ask what’s wrong. Tells a failing machine from a broken sensor, and shows the readings that prove it.', live: 'https://alshadnjr.github.io/living-factory/', kind: 'loom', bg: blue.deep, ink: blue.mist, a: blue.strong, b: blue.soft },
  { repo: 'live-schematic', name: 'Live Schematic', desc: 'Switches an old electrical drawing on. Press its buttons, see where the power goes, and find the broken part.', live: 'https://alshadnjr.github.io/live-schematic/', kind: 'circuit', bg: violet.strong, ink: violet.mist, a: violet.mist, b: violet.deep },
  { repo: 'ram-diet', name: 'RAM Diet', desc: 'Finds how little memory a Docker app really needs, by giving it less until your own test breaks.', live: 'https://alshadnjr.github.io/ram-diet/', kind: 'cinch', bg: red.strong, ink: red.mist, a: red.mist, b: red.deep },
  { repo: 'slotwise', name: 'Slotwise', desc: 'Campus booking for courts, lab gear and rooms. See what is free on one live timetable and book in two taps. Team project.', live: 'https://slotwise.perfectionists.me', kind: 'pleats', bg: blue.mist, ink: blue.deep, a: blue.soft, b: blue.strong },
  { repo: 'detent-relay', name: 'Detent Relay', desc: 'A desktop gear shifter for switching Gemini CLI models, with spring physics and synthesised gearbox sounds.', kind: 'weave', bg: rose.mist, ink: rose.deep, a: rose.soft, b: rose.strong },
  { repo: 'bipartite-resonance', name: 'MelodyMap', desc: 'Recommends music by comparing listeners across a graph of who played and liked what.', kind: 'twill', bg: blue.strong, ink: blue.mist, a: blue.deep, b: blue.soft },
  { repo: 'careeros-ai', name: 'CareerOS AI', desc: 'An internship-hunting platform that gathers openings in one place.', kind: 'chevron', bg: green.mist, ink: green.deep, a: green.strong, b: green.soft },
];

const spring = { stiffness: 150, damping: 18, mass: 0.5 };

function Card({ project: p }) {
  const ref = useRef(null);
  useOnScreen(ref);
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);
  const px = useSpring(useMotionValue(0), spring);
  const py = useSpring(useMotionValue(0), spring);

  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = ref.current.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    rotateX.set(y * -7); rotateY.set(x * 9); px.set(x * 44); py.set(y * 44);
  };
  const reset = () => [rotateX, rotateY, px, py].forEach((v) => v.set(0));

  return (
    <li className="card-slot">
      <motion.article
        ref={ref}
        className="card"
        style={{ '--card': p.bg, '--card-ink': p.ink, '--px': px, '--py': py, rotateX, rotateY, transformPerspective: 1100 }}
        whileTap={{ scale: 0.985 }}
        onPointerMove={onPointerMove}
        onPointerLeave={reset}
      >
        <div className="card-cloth"><Pattern kind={p.kind} a={p.a} b={p.b} bg={p.bg} /></div>
        <div className="card-text">
          <h3><a href={`https://github.com/alshadnjr/${p.repo}`} target="_blank" rel="noopener noreferrer">{p.name}</a></h3>
          <p>{p.desc}</p>
          <span className="card-links">
            <span className="card-go" aria-hidden="true">GitHub <ArrowUpRight size={18} /></span>
            {p.live && <a className="card-live" href={p.live} target="_blank" rel="noopener noreferrer">Try it live <ArrowUpRight size={18} aria-hidden="true" /></a>}
          </span>
        </div>
      </motion.article>
    </li>
  );
}

export default function Gallery() {
  const ref = useRef(null);
  const track = useRef(null);
  const pin = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    // Desktop: the wheel pulls the row of cloth sideways.
    mm.add(`${MOTION_OK} and (pointer: fine) and (min-width: 900px)`, () => {
      ref.current.classList.add('pinned');
      const distance = () => Math.max(0, track.current.scrollWidth - window.innerWidth);
      const slide = gsap.to(track.current, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'center center', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      pin.current = slide.scrollTrigger;
      gsap.utils.toArray('.card-cloth').forEach((c, i) => {
        if (i < 2) return;
        gsap.fromTo(c, { clipPath: 'inset(0% 0% 0% 70%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left 100%', end: 'left 70%', scrub: true },
        });
      });
      return () => { ref.current?.classList.remove('pinned'); pin.current = null; };
    });
    // Touch: the row swipes natively, and the threads shift as you do.
    mm.add(`${MOTION_OK} and (pointer: coarse), ${MOTION_OK} and (max-width: 899px)`, () => {
      const row = ref.current, cards = gsap.utils.toArray('.card');
      let queued = false;
      const shift = () => {
        queued = false;
        const box = row.getBoundingClientRect();
        if (box.top > window.innerHeight || box.bottom < 0) return;
        const mid = row.clientWidth / 2, dy = (box.top / window.innerHeight - 0.3) * 50;
        cards.map((c) => [c, c.getBoundingClientRect()]).forEach(([c, b]) => {
          const off = (b.left + b.width / 2 - mid) / row.clientWidth;
          if (Math.abs(off) > 1.2) return;
          c.querySelector('.pattern').style.transform = `translate3d(${(off * -34).toFixed(1)}px, ${Math.max(-26, Math.min(26, dy)).toFixed(1)}px, 0) scale(1.24)`;
        });
      };
      const queue = () => { if (!queued) { queued = true; requestAnimationFrame(shift); } };
      row.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('scroll', queue, { passive: true });
      shift();
      gsap.from('.card-slot', { y: 70, rotate: 2.5, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 85%' } });
      return () => {
        row.removeEventListener('scroll', queue);
        window.removeEventListener('scroll', queue);
        cards.forEach((c) => { c.querySelector('.pattern').style.transform = ''; });
      };
    });
    return () => mm.revert();
  }, []);

  // Tabbing to a card that is off to the side brings it into view.
  const onFocus = (e) => {
    const st = pin.current, slot = e.target.closest('.card-slot');
    if (!st || !slot || !e.target.matches(':focus-visible')) return;
    const x = Math.max(0, Math.min(st.end - st.start, slot.offsetLeft - (window.innerWidth - slot.offsetWidth) / 2));
    ref.current.scrollLeft = 0;
    scrollToY(st.start + x);
    ScrollTrigger.update();
  };

  return (
    <div ref={ref} className="gallery" onFocus={onFocus}>
      <ul ref={track} className="gallery-track">{FEATURED.map((p) => <Card key={p.repo} project={p} />)}</ul>
    </div>
  );
}
