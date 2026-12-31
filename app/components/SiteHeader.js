'use client';

import { useEffect, useRef, useState } from 'react';

const links = [
  ['Community', '#community'],
  ['Formats', '#formats'],
  ['Meets', '#explore'],
  ['Newsletter', '#newsletter'],
];

const trackedSections = new Set([...links.map(([, href]) => href.slice(1)), 'events', 'past-meets', 'roadmap', 'honour-wall', 'manage-content']);

export default function SiteHeader({ canManage = false }) {
  const header = useRef(null);
  const menu = useRef(null);
  const [active, setActive] = useState('');

  useEffect(() => {
    const element = header.current;
    const main = document.getElementById('main-content');
    if (!element || !main) return;
    let frame = null;
    let previous = '';

    function update() {
      frame = null;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const progress = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
      const marker = element.getBoundingClientRect().bottom + 36;
      let current = '';
      for (const section of main.querySelectorAll('section[id], #manage-content')) {
        if (!trackedSections.has(section.id)) continue;
        if (section.getBoundingClientRect().top > marker) break;
        current = `#${section.id}`;
      }
      element.style.setProperty('--scroll-progress', String(progress));
      if (current !== previous) {
        previous = current;
        setActive(current);
      }
    }

    function schedule() {
      if (frame === null) frame = window.requestAnimationFrame(update);
    }

    const size = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    size?.observe(main);
    size?.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => {
      size?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);
  const currentLink = active === '#past-meets' ? '#explore' : active;

  function closeMenu(event) {
    menu.current.open = false;
    if (event.detail === 0) document.getElementById(event.currentTarget.hash.slice(1))?.focus();
  }

  return (
    <header className="site-header" ref={header}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="wrap header-inner">
        <a className="wordmark" href="#top"><span className="brand-mark" aria-hidden="true">✳</span> WINLEAP<span className="wordmark-dot">.</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([text, href]) => <a key={href} href={href} aria-current={currentLink === href ? 'location' : undefined}>{text}</a>)}
          {canManage && <a href="#manage-content" aria-current={active === '#manage-content' ? 'location' : undefined}>Manage content</a>}
        </nav>
        <a className="button button-dark header-cta" href="#events" aria-current={active === '#events' ? 'location' : undefined}>Upcoming meets <span aria-hidden="true">↗</span></a>
        <details className="mobile-menu" ref={menu} onKeyDown={(event) => {
          if (event.key === 'Escape' && menu.current.open) {
            menu.current.open = false;
            menu.current.querySelector('summary').focus();
          }
        }}>
          <summary>Menu</summary>
          <nav aria-label="Mobile navigation">
            {links.map(([text, href]) => <a key={href} href={href} aria-current={currentLink === href ? 'location' : undefined} onClick={closeMenu}>{text}</a>)}
            <a href="#events" aria-current={active === '#events' ? 'location' : undefined} onClick={closeMenu}>Upcoming meets</a>
            {canManage && <a href="#manage-content" aria-current={active === '#manage-content' ? 'location' : undefined} onClick={closeMenu}>Manage content</a>}
          </nav>
        </details>
      </div>
    </header>
  );
}
