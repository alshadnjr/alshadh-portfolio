import { useEffect, useState, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
export { gsap, ScrollTrigger };

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const EASE = [0.2, 0.8, 0.2, 1];

export function useMedia(query) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches
  );
}

let lenis = null;
export function scrollToY(target, options) {
  if (lenis) lenis.scrollTo(target, options);
  else if (typeof target === 'number') window.scrollTo({ top: target });
  else target.scrollIntoView({ behavior: window.matchMedia(MOTION_OK).matches ? 'smooth' : 'auto' });
}

/** Smooth wheel scrolling for mouse users. Touch keeps the phone's own scrolling. */
export function useSmoothScroll() {
  const enabled = useMedia(`${MOTION_OK} and (pointer: fine)`);

  useEffect(() => {
    if (!enabled) return undefined;
    lenis = new Lenis({ lerp: 0.12 });
    const tick = (time) => lenis?.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
  }, [enabled]);

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', link.hash);
      scrollToY(target);
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Content height changes when live data arrives or filters change.
  useEffect(() => {
    let timer, last = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const h = document.body.offsetHeight;
        if (Math.abs(h - last) > 2) ScrollTrigger.refresh();
        last = document.body.offsetHeight;
      }, 180);
    });
    ro.observe(document.body);
    return () => { clearTimeout(timer); ro.disconnect(); };
  }, []);
}

/** Whichever section crosses the middle of the screen dyes the whole page. */
export function useActiveSection() {
  const [active, setActive] = useState('top');
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-50% 0px -50% 0px' }
    );
    document.querySelectorAll('[data-section]').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return active;
}

/** Adds the `in` class while an element is on screen, so loops only run when seen. */
export function useOnScreen(ref, margin = '80px') {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('on', e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
}
