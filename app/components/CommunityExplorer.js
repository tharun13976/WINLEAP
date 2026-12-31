'use client';

import { useRef, useState } from 'react';
import { filterEntries } from '../data/filterEntries.mjs';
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

function ContentCard({ entry, industries, index }) {
  return (
    <article className="content-card" data-scroll-reveal="card" data-reveal-order={index}>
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

export default function CommunityExplorer({ groups, industries }) {
  const [active, setActive] = useState('all');
  const [query, setQuery] = useState('');
  const search = useRef(null);
  const visible = filterEntries(groups, industries, active, query);
  const count = visible.reduce((total, group) => total + group.entries.length, 0);
  const activeLabel = industries.find(({ id }) => id === active)?.label;
  const hasQuery = Boolean(query.trim());

  function reset() {
    setActive('all');
    setQuery('');
    search.current?.focus();
  }

  return (
    <div className="explorer">
      <div className="wrap filter-panel">
        <div className="filter-heading">
          <h2>{industries.length ? 'Explore by topic' : 'Explore community content'}</h2>
          <p>Search events, recaps, and newsletter issues{industries.length ? ', then narrow the results by topic.' : '.'}</p>
        </div>
        <div className="explorer-search" role="search" aria-label="Community content">
          <label htmlFor="community-search">Search community content</label>
          <div className="search-actions">
            <input ref={search} id="community-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by title, topic, or keyword" />
            <button type="button" className="button" onClick={reset} disabled={active === 'all' && !query}>Reset filters</button>
          </div>
        </div>
        {industries.length > 0 && <div className="filter-buttons" role="group" aria-label="Filter content by topic">
          {[{ id: 'all', label: 'All topics' }, ...industries].map(({ id, label }) => (
            <button type="button" key={id} aria-pressed={active === id} onClick={() => setActive(id)}><span className="filter-mark" aria-hidden="true">{active === id ? '✓' : '○'}</span>{label}</button>
          ))}
        </div>}
        <p className="result-count" role="status">{count} {count === 1 ? 'item' : 'items'}{hasQuery ? ` matching “${query.trim()}”` : ''}{activeLabel ? ` in ${activeLabel}` : ''}.{count === 0 && (hasQuery || activeLabel ? ' Try another search or reset the filters.' : ' No content has been listed here yet.')}</p>
        <nav className="result-jumps" aria-label="Jump to results">
          {visible.map(({ id, title, entries }) => <a href={`#${id}`} key={id}>{title} <span>({entries.length})</span></a>)}
        </nav>
      </div>
      {visible.map((group) => (
        <section key={group.id} id={group.id} tabIndex={-1} className="wrap section archive-section" aria-labelledby={`${group.id}-title`}>
          <SectionHeading number={group.number} label={group.label} title={group.title} intro={group.intro} id={`${group.id}-title`} />
          {group.entries.length ? (
            <div className="card-grid">
              {group.entries.map((entry, index) => <ContentCard key={entry.id} entry={entry} industries={industries} index={index} />)}
            </div>
          ) : <p className="empty-state" data-scroll-reveal>{hasQuery ? 'No matching results in this section. Try a different word or reset the filters.' : group.empty}</p>}
        </section>
      ))}
    </div>
  );
}
