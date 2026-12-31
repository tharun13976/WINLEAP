import test from 'node:test';
import assert from 'node:assert/strict';
import { editorPreview } from '../app/lib/editorPreview.mjs';

const event = (id, status, title) => ({ id, type: 'events', slot: '', status, data: { title, format: 'Talk', description: 'Community discussion.' } });

test('preview overlays only the selected entry without mutating saved records', () => {
  const records = [event('live', 'published', 'Live title'), event('other-draft', 'draft', 'Other draft')];
  const result = editorPreview(records, event('live', 'published', 'Edited title'));
  assert.deepEqual(result.content.records.map(({ status, data }) => [status, data.title]), [['published', 'Edited title'], ['draft', 'Other draft']]);
  assert.equal(records[0].data.title, 'Live title');
  assert.equal(editorPreview(records).content.records, records);
});

test('preview validates fields and supports an unsaved entry or a built-in slot', () => {
  assert.match(editorPreview([], event(undefined, 'draft', '')).error, /Title/);
  assert.equal(editorPreview([], event(undefined, 'draft', 'New meet')).content.records[0].status, 'published');
  const form = { type: 'roadmap', slot: 'Q1', data: { title: 'Plan', text: 'Make a plan.' } };
  const records = [{ ...form, id: 'roadmap_Q1', status: 'draft' }];
  const result = editorPreview(records, form);
  assert.equal(result.content.records.length, 1);
  assert.equal(result.content.records[0].id, 'roadmap_Q1');
  assert.equal(records[0].status, 'draft');
});
