import React, { useLayoutEffect, useRef } from 'react';
import { gsap, MOTION_OK, ScrollTrigger, useOnScreen } from '../lib/motion';
import Headline from './Headline';

const SKILL_GROUPS = [
  {
    id: 'web',
    title: 'Web',
    summary: 'Interfaces, APIs, auth, databases and desktop apps.',
    tools: [
      'React',
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'Framer Motion',
      'Three.js',
      'React Query',
      'Zustand',
      'Vite',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
      'PostgreSQL',
      'Prisma',
      'Supabase',
      'Socket.IO',
      'Electron',
      'Zod',
      'Sharp',
      'Cloudinary',
      'jsPDF',
      'Vercel',
    ],
  },
  {
    id: 'aiml',
    title: 'AI and ML',
    summary: 'LLM apps, deep learning, computer vision, data pipelines and graph algorithms.',
    tools: [
      'Python',
      'LLM apps',
      'RAG',
      'MCP',
      'FastAPI',
      'PyTorch',
      'TorchVision',
      'YOLOv8',
      'OpenCV',
      'scikit-learn',
      'LightGBM',
      'Transformers',
      'pandas',
      'Polars',
      'DuckDB',
      'matplotlib',
      'Chart.js',
      'Streamlit',
      'Flask',
      'Gemini API',
      'NetworkX',
      'Prim and Kruskal',
      'Bipartite graphs',
    ],
  },
  {
    id: 'iot',
    title: 'IoT and systems',
    summary: 'Sensor data, real-time messaging and containers.',
    tools: [
      'IoT architecture',
      'Sensor telemetry',
      'MQTT',
      'WebSockets',
      'Network routing',
      'REST API design',
      'Docker',
      'Shell scripting',
      'Makefiles',
      'Git and GitHub Actions',
    ],
  },
];

/** Three woven bands. They drift on their own and run faster the faster you scroll. */
function Ribbons() {
  const ref = useRef(null);
  useOnScreen(ref);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add(MOTION_OK, () => {
      const runs = gsap.utils.toArray('.ribbon-run').map((run, i) =>
        gsap.fromTo(run, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 38 + i * 6, ease: 'none', repeat: -1, paused: true }));
      const speed = { v: 1 };
      const settle = gsap.quickTo(speed, 'v', { duration: 0.8, ease: 'power2.out', onUpdate: () => runs.forEach((r) => r.timeScale(speed.v)) });
      ScrollTrigger.create({
        trigger: ref.current, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => runs.forEach((r) => (self.isActive ? r.play() : r.pause())),
        onUpdate: (self) => settle(1 + Math.min(7, Math.abs(self.getVelocity()) / 260)),
      });
      const calm = () => settle(1);
      ScrollTrigger.addEventListener('scrollEnd', calm);
      return () => ScrollTrigger.removeEventListener('scrollEnd', calm);
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} className="ribbons" aria-hidden="true">
      {SKILL_GROUPS.map((g) => (
        <div key={g.id} className="ribbon">
          <div className="ribbon-run">
            {[0, 1].map((k) => <span key={k}>{g.tools.slice(0, 10).map((t) => <b key={t}>{t}</b>)}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Skills({ githubData }) {
  const confirmed = new Set(githubData?.confirmedRepoTools || []);
  return (
    <section id="skills" className="section skills" data-section aria-labelledby="skills-heading">
      <Headline id="skills-heading" lines={['What I', 'work with']} />
      <Ribbons />
      <div className="skill-groups">
        {SKILL_GROUPS.map((g) => (
          <div key={g.id} className="skill-group">
            <h3>{g.title}</h3>
            <p>{g.summary}</p>
            <ul className="plain-list">
              {g.tools.map((t) => <li key={t} className={confirmed.has(t) ? 'confirmed' : undefined}>{t}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="skills-note">Tools in bold were found in the code of my public repositories.</p>
    </section>
  );
}
