import test from 'node:test';
import assert from 'node:assert/strict';
import { editSandboxRecords, normalizeSandboxRecords } from '../app/admin/demo/sandboxContent.mjs';
import { applyPublicContent } from '../app/lib/publicContent.mjs';

const event = { type: 'events', status: 'draft', data: { title: 'Workshop', format: 'Workshop', description: 'A conversation.' } };
const defaults = { copy: {}, benefits: [], formats: [], roadmap: [], groups: [{ id: 'events' }] };
const render = (records, resolveMedia) => applyPublicContent(defaults, { mode: 'published', records }, resolveMedia).groups[0].entries;

test('sandbox draft survives serialization and only published entries appear in its preview', () => {
  const draft = editSandboxRecords([], 'POST', null, event, () => 'example');
  const restored = normalizeSandboxRecords(JSON.parse(JSON.stringify(draft.records)));
  assert.equal(restored[0].data.title, 'Workshop');
  assert.deepEqual(render(restored), []);
  const published = editSandboxRecords(restored, 'PATCH', 'example', { ...event, status: 'published' });
  assert.equal(render(published.records)[0].title, 'Workshop');
  assert.deepEqual(render(editSandboxRecords(published.records, 'DELETE', 'example').records), []);
  assert.throws(() => editSandboxRecords(restored, 'PATCH', 'example', { ...event, type: 'newsletters' }), /cannot be changed/);
});

test('sandbox validation drops malformed stored entries and can render local media without a live API URL', () => {
  const record = { ...event, id: 'valid', status: 'published', data: { ...event.data, cover: { id: '12345678-1234-4234-8234-123456789abc.png', alt: 'Workshop team' } } };
  const restored = normalizeSandboxRecords([record, { ...record, id: '../invalid' }, { ...record, status: 'bad' }]);
  assert.equal(restored.length, 1);
  assert.equal(render(restored)[0].image.src, '/api/media?entry=valid&kind=cover');
  assert.equal(render(restored, (_entry, _kind, id) => id === record.data.cover.id ? 'blob:local-cover' : null)[0].image.src, 'blob:local-cover');
  assert.equal(render(restored, () => undefined)[0].image, undefined);
});
