'use client';

import { useEffect } from 'react';

export default function ScrollReveal({ rootId }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root || !('IntersectionObserver' in window)) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observed = new Set();
    const revealed = new WeakSet();
    const animations = new Map();
    const stopAnimations = () => {
      for (const animation of animations.values()) animation.cancel();
      animations.clear();
    };
    const handleMotionChange = () => {
      if (motion.matches) stopAnimations();
    };
    const handleFocus = ({ target }) => {
      for (const [element, animation] of animations) {
        if (element.contains(target)) {
          animation.cancel();
          animations.delete(element);
        }
      }
    };

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !observed.delete(target)) continue;
        observer.unobserve(target);
        revealed.add(target);
        if (motion.matches || target.matches(':focus-within') || typeof target.animate !== 'function') continue;

        const isCard = target.dataset.scrollReveal === 'card';
        const delay = Math.min(Number(target.dataset.revealOrder) || 0, 3) * 55;
        const animation = target.animate(
          [
            { opacity: isCard ? 0.25 : 0.45, transform: isCard ? 'translateY(26px) scale(.97)' : 'translateY(22px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 560, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.25,1)' },
        );
        animations.set(target, animation);
        animation.addEventListener('finish', () => animations.delete(target), { once: true });
      }
    }, { rootMargin: '0px 0px -16px 0px' });

    function syncTargets() {
      for (const target of observed) {
        if (root.contains(target)) continue;
        observer.unobserve(target);
        observed.delete(target);
      }
      for (const [target, animation] of animations) {
        if (root.contains(target)) continue;
        animation.cancel();
        animations.delete(target);
      }
      for (const target of root.querySelectorAll('[data-scroll-reveal]')) {
        if (observed.has(target) || revealed.has(target)) continue;
        observed.add(target);
        observer.observe(target);
      }
    }

    syncTargets();
    const mutations = new MutationObserver(syncTargets);
    mutations.observe(root, { childList: true, subtree: true });
    motion.addEventListener('change', handleMotionChange);
    root.addEventListener('focusin', handleFocus);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      motion.removeEventListener('change', handleMotionChange);
      root.removeEventListener('focusin', handleFocus);
      stopAnimations();
    };
  }, [rootId]);

  return null;
}
