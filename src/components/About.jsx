import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Globe2, Layers } from 'lucide-react';

const SPOKEN_LANGUAGES = [
  { name: 'English', proficiency: 'Speak · Write · Read' },
  { name: 'Malayalam', proficiency: 'Speak · Write · Read' },
  { name: 'Tamil', proficiency: 'Speak · Write · Read' },
  { name: 'Hindi', proficiency: 'Speak · Write · Read' },
];

const FOCUS_TRACKS = [
  {
    icon: Layers,
    code: '01 // WEB',
    title: 'Full-Stack Applications',
    desc: 'React, Next.js, TypeScript, Node.js, Express, MongoDB, Prisma & Supabase.',
  },
  {
    icon: Cpu,
    code: '02 // AI + ML',
    title: 'Applied ML & Vision',
    desc: 'PyTorch, FastAPI, YOLOv8, OpenCV, scikit-learn & Gemini API workflows.',
  },
  {
    icon: Globe2,
    code: '03 // CSE-IOT',
    title: 'IoT & Graph Systems',
    desc: 'Connected telemetry pipelines, Socket.IO streams, Prim/Kruskal & NetworkX.',
  },
];

export default function About() {
  return (
    <section id="about" className="section-shell" aria-labelledby="about-heading">
      <div className="section-inner">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
        >
          <div>
            <div className="section-kicker">01 // Operator Profile</div>
            <h2 id="about-heading" className="section-title">
              Engineering practical systems across Web, AI/ML &amp; IoT.
            </h2>
          </div>
          <p className="section-subtitle">
            Computer Science &amp; Engineering (IoT) undergraduate at Jain University, Bengaluru.
          </p>
        </motion.div>

        <div className="about-grid">
          <motion.div
            className="card-panel about-copy"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
          >
            <span className="mono-label">IDENTITY // BENGALURU, INDIA</span>
            <p className="about-lead">
              I am Alshadh, a CSE (IoT) student at Jain University building full-stack web tools,
              machine-learning pipelines, and telemetry-driven systems with clean dark interfaces.
            </p>
            <p className="about-body">
              My work spans interactive platforms like CareerOS AI and SkinGuard AI, real-time
              computer-vision monitoring, minimum-spanning-tree routing dashboards, graph-based
              recommendation engines, and hackathon team systems such as Avishkar.
            </p>

            <div className="focus-pills">
              {FOCUS_TRACKS.map((track) => {
                const Icon = track.icon;
                return (
                  <div key={track.code} className="focus-cell">
                    <span className="mono-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Icon size={14} color="#B6FF3B" aria-hidden="true" />
                      {track.code}
                    </span>
                    <h3 className="focus-cell-title">{track.title}</h3>
                    <p className="focus-cell-desc">{track.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.aside
            className="card-panel"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            aria-label="Spoken languages"
          >
            <span className="mono-label">COMMUNICATION // LANGUAGES KNOWN</span>
            <h3
              style={{
                margin: '10px 0 6px',
                fontFamily: "var(--font-display, 'Space Grotesk', sans-serif)",
                fontSize: '1.35rem',
                color: '#F3F5F7',
              }}
            >
              Multilingual Collaboration
            </h3>
            <p className="about-body" style={{ fontSize: '0.9rem' }}>
              Languages listed on my academic and engineering resume for team collaboration and
              client communication.
            </p>

            <div className="languages-list">
              {SPOKEN_LANGUAGES.map((lang) => (
                <div key={lang.name} className="spoken-lang-row">
                  <span className="spoken-lang-name">{lang.name}</span>
                  <span className="spoken-lang-modes">{lang.proficiency}</span>
                </div>
              ))}
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
