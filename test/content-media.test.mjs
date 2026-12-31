import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesMedia, maxMediaBytes, readMedia, safeFileName } from '../app/lib/contentMedia.mjs';
import { validateContent } from '../app/lib/contentSchema.mjs';
import { applyPublicContent, publishedMedia } from '../app/lib/publicContent.mjs';

const id = '12345678-abcd-1234-1234-123456789abc';
const entry = { id: 'event-1', type: 'events', status: 'published', data: {
  title: 'Workshop', description: 'A workshop', format: 'Workshop', industries: ['technology'],
  cover: { id: `${id}.png`, alt: 'People in a workshop' },
  attachment: { id: `${id}.pdf`, name: 'Workshop notes.pdf' },
} };

test('media validation restricts types, alt text and download names', () => {
  assert.equal(matchesMedia('image/png', Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10)), true);
  assert.equal(matchesMedia('image/png', Buffer.from('%PDF-1.4')), false);
  assert.equal(matchesMedia('application/pdf', Buffer.from('%PDF-1.4')), true);
  assert.equal(matchesMedia('image/svg+xml', Buffer.from('<svg/>')), false);
  assert.equal(matchesMedia('text/plain', Buffer.from([255])), false);
  assert.equal(safeFileName('bad\r\n/name.exe', 'pdf'), 'badname.pdf');
  assert.equal(validateContent(entry).value.data.cover.alt, entry.data.cover.alt);
  assert.ok(validateContent({ ...entry, data: { ...entry.data, cover: { ...entry.data.cover, alt: ' ' } } }).error);
  assert.ok(validateContent({ ...entry, data: { ...entry.data, attachment: entry.data.cover } }).error);
});

test('upload reader bounds real streamed bytes, including without Content-Length', async () => {
  assert.equal((await readMedia(new Request('http://local/', { method: 'POST', body: 'hello' }))).length, 5);
  const stream = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(maxMediaBytes)); controller.enqueue(Uint8Array.of(1)); controller.close(); } });
  assert.equal(await readMedia(new Request('http://local/', { method: 'POST', body: stream, duplex: 'half' })), null);
});

test('public cards expose entry-scoped URLs and drafts cannot serve uploaded media', () => {
  const defaults = { copy: {}, benefits: [], formats: [], roadmap: [], groups: [{ id: 'events' }] };
  const draft = { ...entry, status: 'draft' };
  assert.equal(publishedMedia(draft, 'cover'), null);
  assert.equal(publishedMedia(entry, 'attachment').name, 'Workshop notes.pdf');
  const [card] = applyPublicContent(defaults, { mode: 'published', records: [draft, entry] }).groups[0].entries;
  assert.equal(card.image.src, '/api/media?entry=event-1&kind=cover');
  assert.equal(card.attachment.url, '/api/media?entry=event-1&kind=attachment');
  assert.equal(card.cover, undefined);
  assert.deepEqual(applyPublicContent(defaults, { mode: 'published', records: [draft] }).groups[0].entries, []);
});
