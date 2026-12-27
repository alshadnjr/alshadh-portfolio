import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import { EMAIL, GITHUB_URL, GMAIL_URL, MAILTO_URL, RESUME_NAME, RESUME_URL } from '../lib/links';
import { gsap, MOTION_OK } from '../lib/motion';
import Headline from './Headline';
import Magnetic from './Magnetic';
import Silk from './Silk';

export default function Contact({ dye }) {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add(MOTION_OK, () => {
      gsap.fromTo('.silk-wrap', { clipPath: 'inset(22% 12% 0% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'top 15%', scrub: true } });
    });
    return () => mm.revert();
  }, []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); } catch { window.location.href = MAILTO_URL; }
  };

  return (
    <section id="contact" ref={ref} className="contact" data-section data-silk={dye} aria-labelledby="contact-heading">
      <div className="silk-wrap"><Silk dye={dye} /></div>
      <div className="contact-body">
        <Headline id="contact-heading" lines={['Let’s build', 'something', 'practical']} />
        <p className="contact-lead">I’m open to internships, software and AI collaborations, and engineering projects.</p>

        <div className="email-line">
          <a href={MAILTO_URL}>{EMAIL}</a>
          <button type="button" onClick={copy} aria-label="Copy email address">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={copied ? 'y' : 'n'} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.16 }}>
                {copied ? <Check size={22} aria-hidden="true" /> : <Copy size={22} aria-hidden="true" />}
              </motion.span>
            </AnimatePresence>
          </button>
          <span className="copied" role="status">{copied ? 'Copied' : ''}</span>
        </div>

        <div className="contact-actions">
          <Magnetic href={GMAIL_URL} target="_blank" rel="noopener noreferrer" className="btn solid">Write in Gmail <ArrowUpRight size={19} aria-hidden="true" /></Magnetic>
          <Magnetic href={RESUME_URL} target="_blank" rel="noopener noreferrer">View résumé</Magnetic>
          <Magnetic href={RESUME_URL} download={RESUME_NAME}>Download résumé <Download size={18} aria-hidden="true" /></Magnetic>
          <Magnetic href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={19} aria-hidden="true" /></Magnetic>
        </div>
      </div>
      <footer className="foot">
        <span>Alshadh, Bengaluru</span>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  );
}
