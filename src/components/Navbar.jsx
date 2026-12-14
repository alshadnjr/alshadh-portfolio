import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'telemetry', label: 'Telemetry' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar() {
  const [activeId, setActiveId] = useState('about');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (id) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="top-nav">
        <a
          href="#top"
          className="brand-pill"
          aria-label="Alshadh Portfolio Top"
          onClick={() => setMobileOpen(false)}
        >
          <span className="status-dot" aria-hidden="true" />
          <span>ALSHADH // CSE-IOT · JAIN UNIVERSITY</span>
        </a>

        <nav className="nav-links" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={isActive ? 'active' : undefined}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          className="mobile-drawer"
          aria-label="Mobile sections"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`mobile-drawer-link${isActive ? ' active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavClick(item.id)}
              >
                <span>{item.label}</span>
                <span>→</span>
              </a>
            );
          })}
        </nav>
      )}
    </>
  );
}
