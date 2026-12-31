'use client';

import { useRef } from 'react';

export default function HeroSpotlight({ children }) {
  const motion = useRef(null);

  function moveSpotlight(event) {
    if (event.pointerType !== 'mouse') return;
    motion.current ??= window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!motion.current.matches) return;
    const art = event.currentTarget;
    const bounds = art.getBoundingClientRect();
    art.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
    art.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
  }

  return <figure className="hero-art" onPointerMove={moveSpotlight}>{children}</figure>;
}
