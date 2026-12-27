import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const spring = { stiffness: 220, damping: 16, mass: 0.4 };

/** A link or button that leans toward the mouse, and presses in under a finger. */
export default function Magnetic({ as = 'a', children, className = 'btn', ...props }) {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  const Tag = motion[as];
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = ref.current.getBoundingClientRect();
    x.set((e.clientX - b.left - b.width / 2) * 0.22);
    y.set((e.clientY - b.top - b.height / 2) * 0.32);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <Tag ref={ref} className={className} style={{ x, y }} whileTap={{ scale: 0.95 }} onPointerMove={onPointerMove} onPointerLeave={reset} {...props}>
      {children}
    </Tag>
  );
}
