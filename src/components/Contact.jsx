import React from 'react';
import { motion } from 'framer-motion';
import { Download, ExternalLink, FileText, Github, Mail } from 'lucide-react';

const EMAIL = 'alshadnjr@gmail.com';
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;
const RESUME_URL = '/assets/Alshadh-Resume.pdf';
const GITHUB_URL = 'https://github.com/alshadnjr';

export default function Contact() {
  return (
    <>
      <section id="contact" className="section-shell" aria-labelledby="contact-heading">
        <div className="section-inner">
          <motion.div
            className="contact-panel"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
          >
            <div>
              <div className="section-kicker">05 // Direct Uplink</div>
              <h2 id="contact-heading" className="section-title" style={{ marginBottom: 14 }}>
                Let&apos;s build something practical.
              </h2>
              <p className="about-body" style={{ maxWidth: '50ch' }}>
                Open to internships, collaborative software/AI builds, and engineering projects.
                Reach me directly in Gmail, open a local mail client via mailto, or inspect my
                resume PDF and GitHub profile.
              </p>

              <div style={{ marginTop: 20 }} className="mono-label">
                DIRECT ADDRESS //{' '}
                <a
                  href={`mailto:${EMAIL}`}
                  style={{ color: '#B6FF3B', textDecoration: 'underline' }}
                >
                  {EMAIL}
                </a>
              </div>
            </div>

            <div className="contact-buttons" aria-label="Contact and resume actions">
              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <Mail size={18} aria-hidden="true" />
                <span>Email me</span>
              </a>

              <a
                href={`mailto:${EMAIL}`}
                className="btn-ghost"
                aria-label="Email me using default mail client fallback"
              >
                <Mail size={16} aria-hidden="true" />
                <span>Mailto fallback</span>
              </a>

              <a
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <FileText size={18} aria-hidden="true" />
                <span>View resume</span>
              </a>

              <a
                href={RESUME_URL}
                download="Alshadh-Resume.pdf"
                className="btn-secondary"
              >
                <Download size={18} aria-hidden="true" />
                <span>Download resume</span>
              </a>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <Github size={18} aria-hidden="true" />
                <span>GitHub</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="site-footer">
        <span>ALSHADH // CSE (IOT) · JAIN UNIVERSITY, BENGALURU</span>
        <span>OBSIDIAN TELEMETRY · BUILT WITH REACT, VITE &amp; FRAMER MOTION</span>
      </footer>
    </>
  );
}
