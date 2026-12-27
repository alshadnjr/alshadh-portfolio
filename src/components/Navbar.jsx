import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { EASE } from '../lib/motion';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'telemetry', label: 'Activity' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ active }) {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const { scrollY, scrollYProgress } = useScroll();

  // Steps aside while reading down, returns on the way back up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const before = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - before) < 4) return;
    setHidden(y > before && y > 160);
  });

  const show = () => { dialog.current.showModal(); setOpen(true); };
  const hide = () => dialog.current.close();

  return (
    <>
      <motion.header
        className={`nav${active === 'top' ? ' over-silk' : ''}`}
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE }}
        onFocusCapture={() => setHidden(false)}
      >
        <a href="#top" className="nav-name">Alshadh</a>
        <nav className="nav-links" aria-label="Sections">
          {NAV_ITEMS.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
              {label}
              {active === id && <motion.span className="nav-thread" layoutId="nav-thread" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            </a>
          ))}
        </nav>
        <button type="button" className="nav-toggle" aria-label="Open menu" aria-expanded={open} aria-controls="menu" onClick={show}>
          <Menu size={24} aria-hidden="true" />
        </button>
        <motion.span className="nav-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      </motion.header>

      <dialog id="menu" ref={dialog} className="menu" aria-label="Menu" onClose={() => setOpen(false)}>
        <button type="button" className="nav-toggle" aria-label="Close menu" onClick={hide}>
          <X size={26} aria-hidden="true" />
        </button>
        <nav aria-label="Sections">
          {NAV_ITEMS.map(({ id, label }, i) => (
            <span key={id} className="menu-mask">
              <a href={`#${id}`} style={{ '--i': i }} aria-current={active === id ? 'location' : undefined} onClick={hide}>{label}</a>
            </span>
          ))}
        </nav>
      </dialog>
    </>
  );
}
