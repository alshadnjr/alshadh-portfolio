import React, { useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { gsap, MOTION_OK, useMedia } from '../lib/motion';
import { SILKS } from '../lib/silks';
import { GMAIL_URL, RESUME_URL } from '../lib/links';
import Magnetic from './Magnetic';
import Silk from './Silk';
import Wordmark from './Wordmark';

export default function Hero({ dye, onDye }) {
  const ref = useRef(null);
  const played = useRef(false);
  const tall = useMedia('(max-width: 700px)');

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add(MOTION_OK, () => {
      // Entrance: the cloth unrolls, the name is stitched on, the words rise.
      const bodies = gsap.utils.toArray('.wm-body');
      if (!played.current) gsap.timeline({ defaults: { ease: 'expo.out' }, onStart: () => { played.current = true; } })
        .fromTo('.silk', { clipPath: 'inset(0% 0% 100% 0%)', scale: 1.18 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.7 }, 0)
        .set(bodies, { strokeDasharray: 1 }, 0)
        .fromTo(bodies, { strokeDashoffset: 1, autoAlpha: 0 }, { strokeDashoffset: 0, duration: 1.25, stagger: 0.07, ease: 'power3.inOut' }, 0.35)
        .to(bodies, { autoAlpha: 1, duration: 0.01, stagger: 0.07 }, 0.36)
        .fromTo('.wm-groove', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'none' }, 1.7)
        .fromTo('.rise > *', { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: 0.08 }, 0.9)
        .fromTo('.hero-actions > *, .dye', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06 }, 1.3)
        .set(bodies, { clearProps: 'strokeDasharray,strokeDashoffset' });

      // Leaving: each letter lifts off at its own pace while the cloth lags behind.
      const leave = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true };
      const lift = [-120, -300, -60, -220, -380, -140, -260];
      gsap.utils.toArray('.wm-letter').forEach((l, i) => gsap.to(l, { y: lift[i % 7], ease: 'none', scrollTrigger: leave }));
      gsap.to('.silk-wrap', { yPercent: 24, ease: 'none', scrollTrigger: leave });
      gsap.to('.hero-copy', { y: -90, opacity: 0, ease: 'none', scrollTrigger: { ...leave, end: '55% top' } });
    });
    return () => mm.revert();
  }, [tall]);

  return (
    <section id="top" ref={ref} className="hero" data-section data-silk={dye} aria-labelledby="hero-name">
      <div className="silk-wrap"><Silk dye={dye} /></div>

      <div className="hero-copy">
        <div className="hero-intro">
          <p className="hero-lead">
            <span className="rise"><span>I build full-stack apps,</span></span>
            <span className="rise"><span>machine learning tools</span></span>
            <span className="rise"><span>and connected systems.</span></span>
          </p>
          <p className="hero-where rise"><span>Computer science (IoT) student at Jain University, Bengaluru. Open to internships.</span></p>
          <div className="hero-actions">
            <Magnetic href={GMAIL_URL} target="_blank" rel="noopener noreferrer" className="btn solid">
              Email me <ArrowUpRight size={19} aria-hidden="true" />
            </Magnetic>
            <Magnetic href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn">View résumé</Magnetic>
          </div>
        </div>

        <fieldset className="dye">
          <legend>Dye the silk</legend>
          {Object.entries(SILKS).map(([key, silk]) => (
            <label key={key} title={silk.label} style={{ '--swatch': silk.soft, '--swatch-deep': silk.strong }}>
              <input type="radio" name="dye" value={key} checked={dye === key} onChange={() => onDye(key)} />
              <span className="swatch" aria-hidden="true">
                {dye === key && <motion.i layoutId="dye-ring" transition={{ type: 'spring', stiffness: 420, damping: 30 }} />}
              </span>
              <span className="sr-only">{silk.label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <h1 id="hero-name" className="hero-name">
        <span className="sr-only">Alshadh</span>
        <Wordmark tall={tall} />
      </h1>
    </section>
  );
}
