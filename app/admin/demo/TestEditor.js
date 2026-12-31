'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import CommunityView from '../../components/CommunityView';
import { matchesMedia, maxMediaBytes, mediaTypes, safeFileName } from '../../lib/contentMedia.mjs';
import { eventGroups } from '../../data/community';
import ContentEditor from '../ContentEditor';
import styles from '../admin.module.css';
import { editSandboxRecords, normalizeSandboxRecords } from './sandboxContent.mjs';
import { openSandbox, readSandbox, saveSandbox } from './sandboxDb.mjs';

const sample = (id, status, title) => ({ id, type: 'events', slot: '', status, data: { title, format: 'Workshop', description: 'A fictional entry for testing the editor.', industries: ['technology'] } });
const types = { events: 'events', 'past-meets': 'recaps', newsletter: 'newsletters' };
const samples = () => [sample('sample-published', 'published', 'Sample published event'), sample('sample-draft', 'draft', 'Sample draft event'), ...eventGroups.flatMap((group) => group.entries.map(({ id, title, description, format, date, industries }) => ({
  id, type: types[group.id], slot: '', status: 'published', data: { title, description, format, date, industries },
})))];
function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function TestEditor({ showSamples, banner }) {
  const key = showSamples ? 'records-with-samples' : 'records';
  const workspace = useRef(null);
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');
  const [api] = useState(() => async (method, id, payload) => {
    const current = workspace.current;
    if (!current) throw new Error('Sandbox storage is not available.');
    if (method === 'GET') return { records: current.records };
    const next = editSandboxRecords(current.records, method, id, payload, randomId);
    await saveSandbox(current.db, key, next.records);
    current.records = next.records;
    if (workspace.current === current) setRecords(next.records);
    return next.response;
  });

  useEffect(() => {
    let active = true;
    let db;
    const urls = new Map();
    async function load() {
      try {
        db = await openSandbox();
        if (!active) { db.close(); return; }
        const saved = await readSandbox(db, key);
        const entries = normalizeSandboxRecords(saved ?? (showSamples ? samples() : []));
        const ids = new Set(entries.flatMap(({ data }) => [data.cover?.id, data.attachment?.id]).filter(Boolean));
        for (const id of ids) {
          if (!active) return;
          const file = await readSandbox(db, `media:${id}`);
          if (active && file instanceof Blob) urls.set(id, URL.createObjectURL(file));
        }
        if (!active) return;
        workspace.current = { db, records: entries, urls };
        setRecords(entries);
      } catch {
        if (active) setError('Browser storage could not be opened. Allow site data and reload the sandbox.');
      }
    }
    void load();
    return () => {
      active = false;
      workspace.current = null;
      db?.close();
      for (const url of urls.values()) URL.revokeObjectURL(url);
    };
  }, [key, showSamples]);

  async function upload(file) {
    const current = workspace.current;
    if (!current) throw new Error('Sandbox storage is not available.');
    if (file.size > maxMediaBytes) throw new Error('Choose a file up to 4 MiB.');
    const spec = Object.hasOwn(mediaTypes, file.type) && mediaTypes[file.type];
    if (!spec || !matchesMedia(file.type, new Uint8Array(await file.arrayBuffer()))) throw new Error('The file contents do not match the selected type.');
    const id = `${randomId()}.${spec.extension}`;
    await saveSandbox(current.db, `media:${id}`, file);
    if (workspace.current === current) current.urls.set(id, URL.createObjectURL(file));
    return { id, name: safeFileName(file.name, spec.extension) };
  }

  const mediaSource = (id) => workspace.current?.urls.get(id);
  return <CommunityView banner={banner} content={{ mode: 'published', records: records ?? [] }} resolveMedia={(_entry, _kind, id) => mediaSource(id)} management={(
    <section className={styles.workspace} aria-labelledby="demo-admin-title">
      <h2 id="demo-admin-title">WINLEAP development sandbox</h2>
      <p>Drafts and files stay in this browser. Publishing updates this page’s visitor preview, not the real homepage. Sample mode has a separate workspace. Use <Link className="text-link" href="/admin">live admin</Link> for real publishing.</p>
      {error ? <p role="alert">{error}</p> : records === null ? <p role="status">Loading sandbox…</p> : <ContentEditor api={api} upload={upload} mediaSource={mediaSource} publishedNotice="Published to this sandbox preview. The public site is unchanged." />}
    </section>
  )} />;
}
