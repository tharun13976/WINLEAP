import test from 'node:test';
import assert from 'node:assert/strict';
import { createContentHandler } from '../app/lib/contentApi.mjs';
import { validateContent } from '../app/lib/contentSchema.mjs';
import { applyPublicContent } from '../app/lib/publicContent.mjs';
import { homeCopy } from '../app/data/homeCopy.mjs';

const origin = 'https://winleap.example';
const event = { type: 'events', status: 'draft', data: { title: ' A workshop ', format: 'Workshop', description: 'A conversation.', industries: ['technology'] } };

function setup(options = {}) {
  const records = new Map();
  let accesses = 0;
  const handle = createContentHandler({
    enabled: () => true, configFor: () => ({ origin, projectId: 'test' }),
    verify: (_config, request) => request.headers.get('cookie') === 'fixture=approved' ? { uid: 'approved' } : null,
    storeFor: () => {
      accesses++;
      return {
        list: async () => [...records.values()],
        create: async (value, uid) => { assert.equal(uid, 'approved'); records.set('fixture', { ...value, id: 'fixture' }); return 'fixture'; },
        update: async (id, value) => {
          const before = records.get(id);
          if (!before) return 'missing';
          if (before.type !== value.type || before.slot !== value.slot) return 'identity';
          records.set(id, { ...value, id });
          return 'ok';
        },
        remove: async (id) => records.delete(id),
      };
    },
    onError: () => {}, ...options,
  });
  function request(method, { payload, body, id, site = origin, approved = true, mime = 'application/json' } = {}) {
    const url = new URL('/api/admin/content', origin);
    if (id) url.searchParams.set('id', id);
    return handle(new Request(url, { method, headers: { origin: site, 'content-type': mime, ...(approved && { cookie: 'fixture=approved' }) }, body: body ?? (payload && JSON.stringify(payload)) }));
  }
  return { request, accesses: () => accesses };
}

const defaults = { copy: homeCopy, benefits: [['01', 'Default benefit', 'Default text']], formats: [{ id: 'talks', title: 'Talks' }], roadmap: [{ quarter: 'Q1', title: 'Default roadmap' }], groups: [{ id: 'events', entries: [{ id: 'sample' }] }, { id: 'past-meets', entries: [] }, { id: 'newsletter', entries: [] }], honourees: [{ name: 'Sample' }], socialLinks: [] };

test('authorized create, list, publish, update, and delete; drafts stay private', async () => {
  const { request } = setup();
  const created = await request('POST', { payload: event });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const list = async () => (await (await request('GET')).json()).records;
  const publicEvents = async () => applyPublicContent(defaults, { mode: 'published', records: await list() }).groups[0].entries;
  assert.equal((await list())[0].status, 'draft');
  assert.deepEqual(await publicEvents(), []);
  assert.equal((await request('PATCH', { id, payload: { ...event, type: 'newsletters' } })).status, 409);
  assert.equal((await request('PATCH', { id, payload: { ...event, status: 'published', data: { ...event.data, title: 'Updated workshop' } } })).status, 200);
  assert.equal((await publicEvents())[0].title, 'Updated workshop');
  assert.equal((await request('DELETE', { id })).status, 200);
  assert.deepEqual(await publicEvents(), []);
  assert.equal((await request('DELETE', { id })).status, 404);
});

test('unauthorized reads and mutations and cross-origin writes never reach storage', async () => {
  const { request, accesses } = setup();
  for (const method of ['GET', 'POST', 'PATCH', 'DELETE']) assert.equal((await request(method, { approved: false })).status, 401);
  for (const method of ['POST', 'PATCH', 'DELETE']) assert.equal((await request(method, { site: 'https://other.example' })).status, 403);
  assert.equal(accesses(), 0);
});

test('live writes report setup blockers without accessing storage', async () => {
  for (const [options, error] of [
    [{ enabled: () => false }, 'The live content editor is disabled. Ask the site owner to enable the CMS.'],
    [{ configFor: () => null }, 'Live admin sign-in is not configured. Ask the site owner to finish Firebase setup.'],
  ]) {
    const { request, accesses } = setup(options);
    const response = await request('POST', { payload: event });
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), { error });
    assert.equal(accesses(), 0);
  }
});

test('malformed, oversized and invalid content is rejected before storage', async () => {
  const { request, accesses } = setup();
  assert.equal((await request('POST', { body: '{' })).status, 400);
  assert.equal((await request('POST', { body: 'x'.repeat(17000) })).status, 413);
  assert.equal((await request('POST', { mime: 'text/plain', payload: event })).status, 415);
  assert.equal((await request('DELETE', { id: '../bad' })).status, 400);
  assert.equal((await request('POST', { payload: { ...event, data: { ...event.data, url: 'javascript:void(0)' } } })).status, 400);
  assert.equal(accesses(), 0);
});

test('schema normalizes input and validates page slots, links, industries and recap images', () => {
  assert.equal(validateContent(event).value.data.title, 'A workshop');
  assert.ok(validateContent({ ...event, type: 'copy', slot: '__proto__' }).error);
  assert.ok(validateContent({ ...event, data: { ...event.data, industries: ['all', '../invalid'] } }).error);
  assert.deepEqual(validateContent({ ...event, data: { ...event.data, industries: ['new-topic', 'new-topic'] } }).value.data.industries, ['new-topic']);
  assert.deepEqual(validateContent({ ...event, data: { ...event.data, industries: [] } }).value.data.industries, []);
  assert.ok(validateContent({ ...event, data: { ...event.data, url: 'https://user:pass@example.org' } }).error);
  assert.ok(validateContent({ ...event, type: 'recaps', data: { ...event.data, imagePath: '/meetings/meet.jpg' } }).error);
  assert.ok(validateContent({ ...event, type: 'recaps', data: { ...event.data, imagePath: '/meetings/../preview/meet.jpg', imageAlt: 'Meeting' } }).error);
  assert.equal(validateContent({ ...event, type: 'recaps', data: { ...event.data, imagePath: '/meetings/meet.jpg', imageAlt: 'Meeting' } }).value.data.imageAlt, 'Meeting');
});

test('published overrides replace default text, and empty/unavailable modes never use sample listings', () => {
  assert.equal(applyPublicContent(defaults, { mode: 'preview', records: [] }), defaults);
  for (const mode of ['empty', 'published', 'unavailable']) assert.deepEqual(applyPublicContent(defaults, { mode, records: [] }).groups[0].entries, []);
  const records = [
    { type: 'copy', status: 'published', slot: 'heroTitle', data: { text: 'A new heading' } },
    { type: 'benefits', status: 'draft', slot: '01', data: { title: 'Private benefit' } },
    { type: 'formats', status: 'published', slot: 'talks', data: { title: 'Learn together' } },
  ];
  const page = applyPublicContent(defaults, { mode: 'published', records });
  assert.equal(page.copy.heroTitle, 'A new heading');
  assert.equal(page.benefits[0][1], 'Default benefit');
  assert.equal(page.formats[0].title, 'Learn together');
  assert.equal(applyPublicContent(defaults, { mode: 'unavailable', records }).copy.heroTitle, homeCopy.heroTitle);
});

test('topics use saved names and IDs, and drafts or removed topics are not shown', async () => {
  const { request } = setup();
  assert.equal((await request('POST', { payload: { type: 'topics', status: 'published', data: { title: ' AI Accessibility ' } } })).status, 201);
  const { records } = await (await request('GET')).json();
  const eventRecord = { ...event, id: 'event', status: 'published', data: { ...event.data, industries: ['fixture', 'technology', 'gone'] } };
  const render = (...entries) => applyPublicContent(defaults, { mode: 'published', records: [eventRecord, ...entries] });
  assert.deepEqual(render(...records).industries, [{ id: 'fixture', label: 'AI Accessibility' }, { id: 'technology', label: 'Foundations' }]);
  assert.deepEqual(render(...records).groups[0].entries[0].industries, ['fixture', 'technology']);
  assert.equal((await request('PATCH', { id: 'fixture', payload: { ...records[0], data: { title: 'Inclusive AI' } } })).status, 200);
  const renamed = render(...(await (await request('GET')).json()).records);
  assert.equal(renamed.industries.find(({ id }) => id === 'fixture').label, 'Inclusive AI');
  assert.deepEqual(renamed.groups[0].entries[0].industries, ['fixture', 'technology']);
  assert.deepEqual(render({ ...records[0], status: 'draft' }).groups[0].entries[0].industries, ['technology']);
  assert.deepEqual(render().groups[0].entries[0].industries, ['technology']);
});

test('storage failures return a non-cacheable, generic response', async () => {
  const { request } = setup({ storeFor: () => { throw new Error('private storage detail'); } });
  const response = await request('GET');
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { error: 'Content storage is temporarily unavailable.' });
});
