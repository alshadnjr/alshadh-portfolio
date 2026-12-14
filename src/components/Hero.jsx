import React, { useCallback, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Download, FileText, Mail } from 'lucide-react';
import HeroSignalCanvas from './HeroSignalCanvas';

const EMAIL = 'alshadnjr@gmail.com';
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}`;
const RESUME_PATH = './assets/Alshadh-Resume.pdf';

export default function Hero({ totals }) {
  const prefersReduced = useReducedMotion();
  const readoutRef = useRef(null);
  const publicCount = String(totals?.publicRepos ?? 9).padStart(2, '0');
  const privateCount = String(totals?.privateRepos ?? 2).padStart(2, '0');

  // Direct DOM text update avoids React re-renders at 60fps during pointer movement
  const handleTelemetry = useCallback((x, y, activeNodes) => {
    if (!readoutRef.current) return;
    if (x === null || y === null) {
      readoutRef.current.textContent = 'SIGNAL BUS // STANDBY';
    } else {
      const px = String(Math.max(0, x)).padStart(4, '0');
      const py = String(Math.max(0, y)).padStart(4, '0');
      const nodes = String(activeNodes).padStart(2, '0');
      readoutRef.current.textContent = `SIGNAL BUS // X:${px} Y:${py} · NODES:${nodes}`;
    }
  }, []);

  const reveal = prefersReduced
    ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
    : {
        initial: { opacity: 0, y: 26 },
        animate: { opacity: 1, y: 0 },
      };

  return (
    <>

      <section id="top" className="hero-shell" aria-labelledby="hero-name">
        <HeroSignalCanvas onCursorTelemetry={handleTelemetry} />
        <div className="hero-vignette" aria-hidden="true" />

        <div className="hero-content">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="hero-kicker"
          >
            <span>01 // FULL-STACK · AI/ML · CSE-IOT</span>
          </motion.div>

          <div className="hero-title-wrap">
            <motion.h1
              id="hero-name"
              className="hero-title"
              initial={reveal.initial}
              animate={reveal.animate}
              transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              Alshadh<span className="hero-title-accent">.</span>
            </motion.h1>
          </div>

          <motion.p
            className="hero-subtitle"
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            Engineering <strong>full-stack web applications</strong> with React, Node.js, and MongoDB alongside{' '}
            <strong>machine learning &amp; AI systems</strong> in Python — focused on practical tools and crisp,
            signal-driven interfaces.
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="cta-row">
              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                aria-label="Email me via Gmail compose"
              >
                <Mail size={18} strokeWidth={2.2} aria-hidden="true" />
                <span>Email me</span>
                <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </a>

              <a
                href={RESUME_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
                aria-label="View resume PDF in a new tab"
              >
                <FileText size={18} strokeWidth={2} aria-hidden="true" />
                <span>View resume</span>
              </a>

              <a
                href={RESUME_PATH}
                download="Alshadh-Resume.pdf"
                className="btn-ghost-icon"
                aria-label="Download resume PDF"
              >
                <Download size={16} strokeWidth={2} aria-hidden="true" />
                <span>Download resume</span>
              </a>
            </div>

            <div className="mailto-fallback">
              Prefer your default email client?{' '}
              <a href={`mailto:${EMAIL}`}>Open mailto:{EMAIL}</a>
            </div>
          </motion.div>
        </div>

        <footer className="hero-telemetry">
          <div className="telemetry-group">
            <span className="telemetry-item">
              <span>PUBLIC REPOS</span>
              <span className="telemetry-val accent">{publicCount}</span>
            </span>
            <span className="telemetry-item">
              <span>PRIVATE REPOS</span>
              <span className="telemetry-val">{privateCount} (TOTALS ONLY)</span>
            </span>
            <span className="telemetry-item">
              <span>BASE</span>
              <span className="telemetry-val">BENGALURU, IN</span>
            </span>
          </div>

          <div className="telemetry-item">
            <span ref={readoutRef} className="telemetry-val" aria-live="off">
              SIGNAL BUS // STANDBY
            </span>
          </div>
        </footer>
      </section>
    </>
  );
}
