'use client';

import { useEffect, useRef, useState } from 'react';

const trackedSections = new Set(['community', 'formats', 'explore', 'events', 'past-meets', 'newsletter', 'roadmap', 'honour-wall', 'manage-content']);

export default function SiteHeader({ canManage = false, hasHonourees = false }) {
  const groups = [
    ['Community', [['About WINLEAP', '#community'], ['One-year outlook', '#roadmap'], ...(hasHonourees ? [['Wall of honour', '#honour-wall']] : [])]],
    ['Meets', [['Meet formats', '#formats'], ['Upcoming meets', '#events'], ['Past meets', '#past-meets']]],
    ['Explore', [['Browse content', '#explore'], ['Newsletter', '#newsletter']]],
  ];
  const utilities = [['Upcoming meets', '#events'], ['Newsletter', '#newsletter'], ...(canManage ? [['Manage content', '#manage-content']] : [])];
  const header = useRef(null);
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
  useEffect(() => {
    function dismiss(event) {
      for (const disclosure of header.current?.querySelectorAll('details[open]') ?? []) {
        if (!disclosure.contains(event.target)) disclosure.open = false;
      }
    }

    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);

  function followLink(event) {
    const target = event.currentTarget.hash;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const disclosure = event.currentTarget.closest('details');
    if (disclosure) disclosure.open = false;
    if (disclosure || target === '#community-search') {
      document.getElementById(target.slice(1))?.focus({ preventScroll: true });
    }
  }

  function closeOnEscape(event) {
    if (event.key !== 'Escape' || !event.currentTarget.open) return;
    event.currentTarget.open = false;
    event.currentTarget.querySelector('summary').focus();
  }

  function navLink([text, href]) {
    return <a key={href} href={href} aria-current={active === href ? 'location' : undefined} onClick={followLink}>{text}</a>;
  }

  return (
    <header className="site-header" ref={header}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="utility-bar">
        <nav className="wrap utility-nav" aria-label="Quick links">{utilities.map(navLink)}</nav>
      </div>
      <div className="wrap header-inner">
        <a className="wordmark" href="#top"><span className="brand-mark" aria-hidden="true">✳</span> WINLEAP<span className="wordmark-dot">.</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {groups.map(([label, children]) => (
            <details className="nav-group" name="winleap-nav" key={label} onKeyDown={closeOnEscape}>
              <summary data-current={children.some(([, href]) => href === active) || undefined}>{label}</summary>
              <div className="nav-panel">{children.map(navLink)}</div>
            </details>
          ))}
          {navLink(['Search', '#community-search'])}
        </nav>
        <details className="mobile-menu" onKeyDown={closeOnEscape}>
          <summary>Menu</summary>
          <nav aria-label="Mobile navigation">
            {groups.map(([label, children]) => <div className="mobile-nav-group" key={label}><p>{label}</p>{children.map(navLink)}</div>)}
            {navLink(['Search', '#community-search'])}
            {canManage && navLink(['Manage content', '#manage-content'])}
          </nav>
        </details>
      </div>
    </header>
  );
}
