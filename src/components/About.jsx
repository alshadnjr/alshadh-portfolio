import React, { useLayoutEffect, useRef } from 'react';
import { gsap, MOTION_OK } from '../lib/motion';

const STATEMENT =
  'I’m Alshadh, a computer science student specialising in IoT. I build tools for AI apps, full-stack products and real-time systems, and I care that they feel good to use.';

const TRACKS = [
  { title: 'AI engineering and ML', desc: 'LLM apps, RAG, MCP, the Gemini API, PyTorch, FastAPI, YOLOv8, OpenCV and scikit-learn.' },
  { title: 'Full-stack applications', desc: 'React, Next.js, TypeScript, Node.js, Express, MongoDB, PostgreSQL, Prisma and Supabase.' },
  { title: 'IoT and graph systems', desc: 'Connected telemetry pipelines, Socket.IO streams, Prim and Kruskal, and NetworkX.' },
];

const LANGUAGES = [
  { name: 'English', native: 'English', lang: 'en' },
  { name: 'Malayalam', native: 'മലയാളം', lang: 'ml' },
  { name: 'Tamil', native: 'தமிழ்', lang: 'ta' },
  { name: 'Hindi', native: 'हिन्दी', lang: 'hi' },
];

export default function About() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add(MOTION_OK, () => {
      gsap.fromTo('.word', { opacity: 0.18 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.statement', start: 'top 82%', end: 'bottom 52%', scrub: 0.4 },
      });
      gsap.utils.toArray('.track').forEach((t) => {
        gsap.from(t.querySelector('.track-line'), { scaleX: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 88%' } });
        gsap.from(t.querySelectorAll('.rise > *'), { yPercent: 115, duration: 1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 88%' } });
      });
      gsap.utils.toArray('.tongue').forEach((t, i) => {
        gsap.from(t, { xPercent: i % 2 ? -16 : 16, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'top 58%', scrub: 0.6 } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="about" ref={ref} className="section about" data-section aria-labelledby="about-heading">
      <h2 id="about-heading" className="sr-only">About</h2>
      <p className="statement" aria-label={STATEMENT}>
        {STATEMENT.split(' ').map((w, i) => <span key={i} className="word" aria-hidden="true">{w} </span>)}
      </p>

      <p className="about-more">
        My AI work makes apps easier to debug and safer to use: LLM Bug Hunt, Agent Undo, Replaylab AI and PII Shield.
        ParityLens shows what a code change really does, and Living Factory and Live Schematic bring machines and wiring drawings to life.
        I also build platforms like CareerOS AI and SkinGuard AI, real-time computer vision monitoring, routing dashboards,
        graph-based recommendation engines, and hackathon team systems such as Avishkar.
      </p>

      <div className="tracks">
        {TRACKS.map((t) => (
          <div key={t.title} className="track">
            <span className="track-line" aria-hidden="true" />
            <h3 className="rise"><span>{t.title}</span></h3>
            <p className="rise"><span>{t.desc}</span></p>
          </div>
        ))}
      </div>

      <div className="tongues">
        <h3>I speak, write and read four languages.</h3>
        <p>Useful for team collaboration and client communication.</p>
        <ul>
          {LANGUAGES.map((l) => (
            <li key={l.name} className="tongue">
              <span lang={l.lang} className="tongue-native" aria-hidden={l.lang === 'en' ? undefined : true}>{l.native}</span>
              {l.lang !== 'en' && <span className="tongue-name">{l.name}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
