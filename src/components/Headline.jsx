import React, { useLayoutEffect, useRef } from 'react';
import { gsap, MOTION_OK } from '../lib/motion';

/** Section headline whose letters stretch wide, like cloth, as it scrolls in. */
export default function Headline({ id, lines }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add(MOTION_OK, () => {
      gsap.utils.toArray('.stretch').forEach((line, i) => {
        gsap.fromTo(line, { '--w': 50 }, {
          '--w': 112, ease: 'none',
          scrollTrigger: { trigger: ref.current, start: `top ${98 - i * 6}%`, end: `top ${42 - i * 6}%`, scrub: 0.5 },
        });
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <h2 id={id} ref={ref} className="headline">
      {lines.map((l) => <span key={l} className="stretch">{l} </span>)}
    </h2>
  );
}
