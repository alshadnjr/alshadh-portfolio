import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Cpu, Layout } from 'lucide-react';

const SKILL_GROUPS = [
  {
    id: 'web',
    code: 'STACK 01 // FULL-STACK',
    title: 'Web Engineering',
    icon: Layout,
    summary: 'Frontend, APIs, auth, databases & desktop packaging used in production repositories.',
    tools: [
      'React',
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'Framer Motion',
      'React Query',
      'Zustand',
      'Vite',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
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
    code: 'STACK 02 // INTELLIGENCE',
    title: 'AI / ML & Algorithms',
    icon: Brain,
    summary: 'Deep learning, computer vision, data pipelines & graph algorithms across Python projects.',
    tools: [
      'Python',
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
      'Prim & Kruskal MST',
      'Bipartite Graphs',
    ],
  },
  {
    id: 'iot',
    code: 'STACK 03 // CONNECTED HARDWARE',
    title: 'IoT & Systems',
    icon: Cpu,
    summary: 'CSE-IoT engineering foundations, real-time telemetry buses & containerized workflows.',
    tools: [
      'CSE-IoT Architecture',
      'Sensor Telemetry Streams',
      'WebSockets / Socket.IO',
      'Emergency Network Routing',
      'REST API Design',
      'Docker',
      'Shell Scripting',
      'Makefile Automation',
      'Git & GitHub Actions',
    ],
  },
];

export default function Skills({ githubData }) {
  const measuredLanguages = githubData?.languageBreakdown || [];

  return (
    <section
      id="skills"
      className="section-shell surface-alt"
      aria-labelledby="skills-heading"
    >
      <div className="section-inner">
        <div className="section-header">
          <div>
            <div className="section-kicker">04 // Technical Capabilities</div>
            <h2 id="skills-heading" className="section-title">
              Languages Measured From Code &amp; Domain Tooling
            </h2>
          </div>
          <p className="section-subtitle">
            Programming languages pulled from repository telemetry, paired with tools verified
            in project code and engineering work. No invented skill percentages.
          </p>
        </div>

        <div style={{ marginBottom: 14 }} className="mono-label">
          MEASURED REPOSITORY LANGUAGES ({measuredLanguages.length})
        </div>

        <div className="measured-langs-strip" role="list" aria-label="Measured GitHub languages">
          {measuredLanguages.map((lang) => (
            <div key={lang.name} className="measured-lang-badge" role="listitem">
              <span
                className="lang-dot"
                style={{ backgroundColor: lang.color }}
                aria-hidden="true"
              />
              <span>{lang.name}</span>
              <span className="mono-label" style={{ color: '#B6FF3B' }}>
                {lang.percentage}%
              </span>
            </div>
          ))}
        </div>

        <div className="skills-columns">
          {SKILL_GROUPS.map((group, idx) => {
            const Icon = group.icon;
            return (
              <motion.div
                key={group.id}
                className="card-panel"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <span
                  className="mono-label"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Icon size={15} color="#B6FF3B" aria-hidden="true" />
                  {group.code}
                </span>
                <h3 className="skill-group-title">{group.title}</h3>
                <p className="about-body" style={{ fontSize: '0.88rem', marginBottom: 16 }}>
                  {group.summary}
                </p>

                <div className="tag-row">
                  {group.tools.map((tool) => (
                    <span
                      key={tool}
                      className={`tech-chip${
                        githubData?.confirmedRepoTools?.includes(tool) ? ' accent' : ''
                      }`}
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
