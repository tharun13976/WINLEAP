'use client';

import { useEffect, useRef, useState } from 'react';
import { contentTypes } from '../lib/contentSchema.mjs';
import { contentTopics } from '../lib/publicContent.mjs';
import { editorPreview } from '../lib/editorPreview.mjs';
import CommunityView from '../components/CommunityView';
import { editableDefaults } from '../data/editorDefaults';
import { mediaTypes } from '../lib/contentMedia.mjs';
import MediaFields, { adminMediaUrl, uploadMedia } from './MediaFields';
import styles from './admin.module.css';

const endpoint = '/api/admin/content';
const blank = (type) => ({ type, slot: '', status: 'draft', data: {} });
const recordLabel = ({ type, slot, data }) => contentTypes[type].slots?.[slot] ?? data.title ?? data.name ?? data.label ?? 'Untitled entry';

function EntryStatus({ status }) {
  return <span className={styles.badge} data-status={status}>{status === 'published' ? 'Published' : status === 'default' ? 'Built-in' : 'Draft'}</span>;
}

async function request(method, id, payload, signal) {
  const response = await fetch(id ? `${endpoint}?id=${encodeURIComponent(id)}` : endpoint, {
    method, cache: 'no-store', signal,
    ...(payload && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || 'The request failed. Please try again.');
  return result;
}

async function loadEntries(api, signal) {
  const result = await api('GET', null, null, signal);
  if (!Array.isArray(result?.records)) throw new Error('The server did not return a content list.');
  return result.records;
}

export default function ContentEditor({ api = request, uploadsEnabled = true, upload = uploadMedia, mediaSource = adminMediaUrl, publishedNotice = 'Entry published. Reload the public page to see it.' }) {
  const [type, setType] = useState('events');
  const [records, setRecords] = useState(null);
  const [form, setForm] = useState(blank('events'));
  const [pending, setPending] = useState('Loading content…');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const editorHeading = useRef(null);
  const [preview, setPreview] = useState(null);
  const previewHeading = useRef(null);
  const previewTrigger = useRef(null);

  useEffect(() => {
    if (preview) previewHeading.current?.focus();
    else previewTrigger.current?.focus();
  }, [preview]);

  function openPreview(event, edit = false) {
    const result = editorPreview(records, edit ? form : null);
    if (result.error) {
      setError(result.error);
      editorHeading.current?.focus();
      return;
    }
    previewTrigger.current = event.currentTarget;
    setError('');
    setPreview({ ...result, edit });
  }
  const definition = contentTypes[type];
  const topics = contentTopics(records ?? []);
  const savedEntries = records?.filter((record) => record.type === type) ?? [];
  const entries = [...savedEntries, ...editableDefaults.filter((record) => record.type === type && !savedEntries.some(({ slot }) => slot === record.slot))];
  const term = query.trim().toLowerCase();
  const visible = entries.filter((record) => (statusFilter === 'all' || record.status === statusFilter) && recordLabel(record).toLowerCase().includes(term));
  const availableSlots = Object.entries(definition.slots ?? {}).filter(([slot]) => form.slot === slot || !savedEntries.some((record) => record.slot === slot));
  const canCreate = !definition.slots || availableSlots.some(([slot]) => !savedEntries.some((record) => record.slot === slot));
  const busy = Boolean(pending);

  useEffect(() => {
    const controller = new AbortController();
    loadEntries(api, controller.signal).then((items) => {
      if (!controller.signal.aborted) setRecords(items);
    }).catch((problem) => {
      if (!controller.signal.aborted) setListError(problem.message);
    }).finally(() => { if (!controller.signal.aborted) setPending(''); });
    return () => controller.abort();
  }, [api]);

  function select(record, focus = false) {
    setForm(record);
    setConfirmDelete(false);
    setError('');
    setNotice('');
    if (focus) editorHeading.current?.focus();
  }

  async function refresh() {
    try {
      const items = await loadEntries(api);
      setRecords(items);
      setListError('');
      return items;
    } catch (problem) {
      setListError(problem.message);
      return null;
    }
  }

  async function act(method, status) {
    setPending(method === 'GET' ? 'Refreshing entries…' : method === 'DELETE' ? 'Deleting entry…' : status === 'published' ? 'Publishing entry…' : 'Saving draft…');
    setError('');
    setNotice('');
    try {
      if (method === 'GET') {
        const items = await refresh();
        if (items) {
          if (form.id && !items.some(({ id }) => id === form.id)) select(blank(type));
          setNotice('Content list refreshed.');
        }
        return;
      }
      const result = await api(method, form.id, method === 'DELETE' ? null : { type, slot: form.slot, status, data: form.data });
      const id = result?.id ?? form.id;
      const items = await refresh();
      const saved = items?.find((record) => record.id === id);
      select(method === 'DELETE' ? blank(type) : saved ?? { ...form, id, status });
      setNotice(method === 'DELETE' ? 'Entry deleted.' : status === 'published' ? publishedNotice : 'Draft saved. It is not public.');
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending('');
    }
  }

  function update(key, value) {
    setForm((current) => ({ ...current, data: { ...current.data, [key]: value } }));
  }

  async function attach(kind, file, limit) {
    setError('');
    setNotice('');
    if (!file.size || file.size > limit || mediaTypes[file.type]?.kind !== kind) {
      setError('Choose a supported, non-empty file no larger than 4 MiB.');
      return;
    }
    setPending('Uploading file…');
    try {
      const asset = await upload(file);
      update(kind, kind === 'cover' ? { id: asset.id, alt: '' } : asset);
      setNotice('File ready. Save the entry to keep the change.');
    } catch (problem) { setError(problem.message); }
    finally { setPending(''); }
  }

  return <>
    <main className={styles.workspace} hidden={Boolean(preview)}>
    <section className={styles.editor} aria-labelledby="content-editor-title">
      <header className={styles.editorHeader}>
        <div>
          <p className={styles.kicker}>Publishing workspace</p>
          <h2 id="content-editor-title">Manage content</h2>
          <p className={styles.muted}>Find an existing entry or create something new.</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} disabled={busy || !records || Boolean(listError)} onClick={(event) => openPreview(event)}>Preview published site</button>
          <button type="button" className={styles.secondary} disabled={busy} onClick={() => act('GET')}>{listError ? 'Retry' : 'Refresh'}</button>
        </div>
      </header>
      {listError && <p role="alert" className={styles.alert}>Could not load the content list: {listError}{records && ' The previous list is shown for reference. Retry to resume editing.'}</p>}
      <fieldset disabled={busy} className={styles.editorControls}>
        <div className={styles.editorGrid}>
          <section className={styles.library} aria-labelledby="content-library-title">
            <div className={styles.sectionHeader}>
              <h3 id="content-library-title">Content library</h3>
              <button type="button" className={styles.secondary} disabled={!records || Boolean(listError) || !canCreate} onClick={() => select(blank(type), true)}>+ New entry</button>
            </div>
            <label>Content type<select value={type} onChange={(event) => {
              const next = event.target.value;
              setType(next);
              setQuery('');
              setStatusFilter('all');
              select(blank(next));
            }}>
              {Object.entries(contentTypes).filter(([key]) => key !== 'copy' && key !== 'benefits').map(([key, item]) => <option value={key} key={key}>{item.label}</option>)}
            </select></label>
            {records && <>
              <div className={styles.filters}>
                <label>Search<input type="search" placeholder="Title or page slot" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
                <label>Status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="all">All statuses</option><option value="draft">Draft</option><option value="published">Published</option>{definition.slots && <option value="default">Built-in</option>}
                </select></label>
              </div>
              <p className={styles.muted} role="status">{visible.length} of {entries.length} {entries.length === 1 ? 'entry' : 'entries'}</p>
              {visible.length ? <ul className={styles.recordList}>{visible.map((record) => <li key={record.id ?? `default-${record.slot}`}>
                <button type="button" aria-pressed={record.id ? form.id === record.id : !form.id && form.slot === record.slot} disabled={Boolean(listError)} onClick={() => select(record, true)}><span>{recordLabel(record)}</span><EntryStatus status={record.status} /></button>
              </li>)}</ul> : <p className={styles.empty}>{entries.length ? 'No entries match your search or status filter.' : 'No saved entries in this category yet.'}</p>}
            </>}
          </section>
          <section className={styles.editPane} aria-labelledby="entry-editor-title">
            <div className={styles.sectionHeader}>
              <div><p className={styles.kicker}>{definition.label}</p><h3 id="entry-editor-title" ref={editorHeading} tabIndex={-1}>{form.status === 'default' ? 'Edit built-in content' : form.id ? 'Edit entry' : 'New entry'}</h3></div>
              {form.id && <EntryStatus status={form.status} />}
            </div>
            <div role="status" className={styles.feedback}>{pending || notice}</div>
            {error && <p role="alert" className={styles.alert}>{error}</p>}
            {!records || listError ? <p className={styles.empty}>{listError ? 'Retry loading the list to continue.' : 'The editor will be ready once the list loads.'}</p> : !form.id && !canCreate ? <p className={styles.empty}>All page slots have entries. Select one from the library to edit it.</p> : <form className={styles.editorForm} onSubmit={(event) => {
            event.preventDefault();
            act(form.id ? 'PATCH' : 'POST', event.nativeEvent.submitter?.value === 'published' ? 'published' : 'draft');
          }}>
            {definition.slots && <label>Page slot<select required disabled={Boolean(form.id) || form.status === 'default'} value={form.slot} onChange={(event) => setForm({ ...form, slot: event.target.value })}>
              <option value="">Choose a slot</option>
              {availableSlots.map(([slot, label]) => <option key={slot} value={slot}>{label}</option>)}
            </select></label>}
            {Object.entries(definition.fields).map(([key, spec]) => {
              const value = form.data[key] ?? '';
              if (spec.type === 'industries') {
                const selected = form.data[key] ?? [];
                const missing = selected.filter((id) => !topics.some((topic) => topic.id === id));
                return <fieldset key={key} className={styles.choices}><legend>Topics (optional)</legend>
                  {!topics.length && <p>No topics available. Publish a topic from the Topics category to start tagging content.</p>}
                  {topics.map(({ id, label }) => <label key={id}>
                    <input type="checkbox" checked={selected.includes(id)} onChange={(event) => update(key, event.target.checked ? [...selected, id] : selected.filter((item) => item !== id))} />{label}
                  </label>)}
                  {missing.length > 0 && <button type="button" className={styles.secondary} onClick={() => update(key, selected.filter((id) => !missing.includes(id)))}>Clear unavailable topics ({missing.length})</button>}
                </fieldset>;
              }
              const props = { value, required: !spec.optional, maxLength: type === 'copy' && form.slot && !form.slot.endsWith('Intro') ? 120 : spec.max, onChange: (event) => update(key, event.target.value) };
              return <label key={key}>{spec.label}{spec.optional && ' (optional)'}{spec.type === 'textarea' ? <textarea {...props} rows={4} /> : <input {...props} type={spec.type} />}</label>;
            })}
            {['events', 'recaps', 'newsletters'].includes(type) && <MediaFields data={form.data} enabled={uploadsEnabled} onUpload={attach} onChange={update} source={mediaSource} />}
            <div className={styles.formFooter}>
              <p>{form.status === 'published' ? 'Saving as a draft will remove this entry from the public site.' : 'Drafts stay private. Publish when the entry is ready for visitors.'}</p>
              <div className={styles.actions}>
                <button className={styles.secondary} type="button" onClick={(event) => openPreview(event, true)}>Preview changes</button>
                <button className={styles.secondary} type="submit" value="draft">{form.status === 'published' ? 'Unpublish and save draft' : 'Save draft'}</button>
                <button className={styles.primary} type="submit" value="published">{form.status === 'published' ? 'Update published entry' : 'Publish'}</button>
                {form.id && !confirmDelete && <button className={styles.danger} type="button" onClick={() => setConfirmDelete(true)}>Delete entry</button>}
              </div>
            </div>
            {confirmDelete && <div className={styles.deleteBox} role="group" aria-label="Confirm deletion">
              <p>Delete “{recordLabel(form)}”? This permanently removes the entry, including its public listing if published.</p>
              <div className={styles.actions}><button type="button" className={styles.danger} onClick={() => act('DELETE')}>Confirm deletion</button><button type="button" className={styles.secondary} onClick={() => setConfirmDelete(false)}>Cancel</button></div>
            </div>}
            </form>}
          </section>
        </div>
      </fieldset>
    </section>
    </main>
    {preview && <>
      <section className={styles.previewBar} aria-labelledby="preview-title">
        <div>
          <h2 id="preview-title" ref={previewHeading} tabIndex={-1}>{preview.edit ? 'Preview changes' : 'Published site preview'}</h2>
          <p>{preview.edit ? 'Only this entry is previewed with your changes. Nothing has been saved or published.' : 'This preview shows published entries only.'}</p>
        </div>
        <button type="button" className={styles.secondary} onClick={() => setPreview(null)}>Back to editor</button>
      </section>
      <CommunityView content={preview.content} privatePreview resolveMedia={(_entry, kind, id, name) => mediaSource(id, kind === 'attachment' ? name : undefined)} />
      <div className={styles.previewBar}><button type="button" className={styles.secondary} onClick={() => setPreview(null)}>Back to editor</button></div>
    </>}
  </>;
}
