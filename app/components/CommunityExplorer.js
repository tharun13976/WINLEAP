'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { filterEntries } from '../data/filterEntries.mjs';
import { explorerUrl, PAGE_SIZE, readExplorerState } from '../data/explorerState.mjs';
import SectionHeading from './SectionHeading';

function EntryArt({ motif, theme }) {
  return (
    <div className={`entry-art ${theme}`} aria-hidden="true">
      <svg viewBox="0 0 220 100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
        {motif === 'circles' ? <><circle cx="88" cy="51" r="31" /><circle cx="132" cy="51" r="31" /><path d="M49 23v16m-8-8h16m114 31v16m-8-8h16" /></> :
          motif === 'workshops' ? <><path d="M65 81V45l35-23v59Zm35 0V43l37-23v61Zm37-39 23 11v28h-23Z" /><path d="M49 81h125m-61-30h10m-10 12h10" /></> :
          <><path d="M60 24h101v54h-49L89 90V78H60Z" /><path d="M76 42h70m-70 16h46m51-50v16m-8-8h16" /></>}
      </svg>
    </div>
  );
}

function ContentCard({ entry, industries, index, focusCard }) {
  return (
    <article ref={focusCard} tabIndex={-1} className="content-card" data-scroll-reveal="card" data-reveal-order={index}>
      {entry.image ? <img className="entry-photo" src={entry.image.src} alt={entry.image.alt} loading="lazy" width="640" height="360" /> : <EntryArt motif={entry.motif} theme={entry.theme} />}
      <div className="card-body">
        <p className="card-meta">{entry.format}{entry.sample && <span className="sample-label">Sample</span>}</p>
        <h3>{entry.title}</h3>
        {entry.date && <p className="entry-date">{entry.date}</p>}
        <p>{entry.description}</p>
        {entry.industries.length > 0 && <ul className="tag-list" aria-label="topics">
          {entry.industries.map((id) => <li key={id}>{industries.find((topic) => topic.id === id)?.label ?? id}</li>)}
        </ul>}
        {entry.url && <a className="text-link" href={entry.url}>{entry.linkText || 'Learn more'} <span aria-hidden="true">↗</span></a>}
        {entry.attachment && <p><a className="text-link" href={entry.attachment.url} download={entry.attachment.name}>Download {entry.attachment.name}</a></p>}
      </div>
    </article>
  );
}

export default function CommunityExplorer({ groups, industries, unavailable, syncUrl = true }) {
  const params = useSearchParams();
  const [filter, setFilter] = useState(() => syncUrl ? readExplorerState(params, industries) : { topic: 'all', query: '' });
  const { query } = filter;
  const topic = industries.some(({ id }) => id === filter.topic) ? filter.topic : 'all';
  const filterKey = JSON.stringify([topic, query]);
  const [pages, setPages] = useState({ filterKey, limits: {} });
  const search = useRef(null);
  const pendingFocus = useRef(null);
  const matched = filterEntries(groups, industries, topic, query);
  const visible = matched.filter(({ entries }) => entries.length > 0);
  const skipped = matched.filter(({ entries }) => entries.length === 0);
  const count = visible.reduce((total, group) => total + group.entries.length, 0);
  const activeLabel = industries.find(({ id }) => id === topic)?.label;
  const filtering = topic !== 'all' || Boolean(query.trim());
  const limits = pages.filterKey === filterKey ? pages.limits : {};

  useEffect(() => {
    if (!syncUrl) return;
    function restore() {
      setFilter(readExplorerState(new URLSearchParams(window.location.search), industries));
      setPages({ filterKey: '', limits: {} });
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [industries, syncUrl]);

  function update(next, method = 'replaceState') {
    setFilter(next);
    setPages({ filterKey: JSON.stringify([next.topic, next.query]), limits: {} });
    if (syncUrl) window.history[method](null, '', explorerUrl(window.location.href, next));
  }

  function reset() {
    update({ topic: 'all', query: '' }, 'pushState');
    search.current?.focus();
  }

  function showMore(id, shown) {
    pendingFocus.current = { id, index: shown };
    setPages({ filterKey, limits: { ...limits, [id]: shown + PAGE_SIZE } });
  }

  return (
    <section className="explorer" id="explore" tabIndex={-1} aria-labelledby="explorer-title">
      <div className="wrap filter-panel">
        <div className="filter-heading">
          <h2 id="explorer-title">Explore community content</h2>
          <p>Find upcoming meets, past recaps, and newsletter issues.</p>
        </div>
        <div className="explorer-search" role="search" aria-label="Community content">
          <label htmlFor="community-search">Search community content</label>
          <div className="search-actions">
            <input ref={search} id="community-search" type="search" value={query} onChange={(event) => update({ topic, query: event.target.value })} placeholder="Search by title, topic, or keyword" />
            <button type="button" className="button" onClick={reset} disabled={topic === 'all' && !query}>Reset filters</button>
          </div>
        </div>
        {industries.length > 0 && <div className="filter-buttons" role="group" aria-label="Filter content by topic">
          {[{ id: 'all', label: 'All topics' }, ...industries].map(({ id, label }) => (
            <button type="button" key={id} aria-pressed={topic === id} onClick={() => topic !== id && update({ topic: id, query }, 'pushState')}><span className="filter-mark" aria-hidden="true">{topic === id ? '✓' : '○'}</span>{label}</button>
          ))}
        </div>}
        <p className="result-count" role="status">{count > 0 ? `${count} ${count === 1 ? 'item' : 'items'}${activeLabel ? ` in ${activeLabel}` : ''}.` : ''}</p>
        {visible.length > 0 && <nav className="result-jumps" aria-label="Jump to results">
          {visible.map(({ id, title, entries }) => <a href={`#${id}`} key={id}>{title} <span>({entries.length})</span></a>)}
        </nav>}
      </div>
      {skipped.length > 0 && (
        <div className="wrap explorer-empty">
          {skipped.map(({ id }) => <span className="result-anchor" tabIndex={-1} id={id} key={id} role="group" aria-labelledby="listings-notice" />)}
          <p id="listings-notice" role={count === 0 ? 'status' : undefined}>{unavailable ? 'Published listings are temporarily unavailable. Please try again later.' : filtering ? (count ? 'Other sections have no matches for these filters.' : 'No matches. Try another search or reset the filters.') : count ? 'More meets, recaps, and newsletter issues will appear here as they’re published.' : 'No meets, recaps, or newsletter issues are listed yet.'}</p>
          {filtering && !unavailable ? <button type="button" className="button" onClick={reset}>Reset filters <span aria-hidden="true">↺</span></button> : <div className="empty-links"><a href="#formats">Explore meet formats</a><a href="#community">Get to know WINLEAP</a></div>}
        </div>
      )}
      {visible.map((group) => {
        const shown = limits[group.id] ?? PAGE_SIZE;
        return (
          <section key={group.id} id={group.id} tabIndex={-1} className="wrap section archive-section" aria-labelledby={`${group.id}-title`}>
            <SectionHeading number={group.number} label={group.label} title={group.title} intro={group.intro} id={`${group.id}-title`} />
            <div className="card-grid" id={`${group.id}-cards`}>
              {group.entries.slice(0, shown).map((entry, index) => <ContentCard key={entry.id} entry={entry} industries={industries} index={index % PAGE_SIZE} focusCard={(node) => {
                const pending = pendingFocus.current;
                if (node && pending?.id === group.id && pending.index === index) {
                  pendingFocus.current = null;
                  node.focus();
                }
              }} />)}
            </div>
            {shown < group.entries.length && <button type="button" className="button show-more" onClick={() => showMore(group.id, shown)} aria-controls={`${group.id}-cards`} aria-label={`Show more: ${group.title}`}>Show more <span aria-hidden="true">↓</span></button>}
          </section>
        );
      })}
    </section>
  );
}
