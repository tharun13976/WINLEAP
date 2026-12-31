import assert from 'node:assert/strict';
import test from 'node:test';
import { explorerUrl, PAGE_SIZE, readExplorerState, selectFeaturedMeet } from '../app/data/explorerState.mjs';
import { filterEntries } from '../app/data/filterEntries.mjs';

const industries = [{ id: 'design', label: 'Product design' }, { id: 'tech', label: 'Technology' }];

test('explorer URLs preserve unrelated params, hashes, and multiword searches', () => {
  const base = 'https://example.com';
  const state = { topic: 'design', query: 'design & research ' };
  const url = new URL(explorerUrl(`${base}/admin/demo?samples=1#events`, state), base);
  assert.equal(url.pathname, '/admin/demo');
  assert.equal(url.searchParams.get('samples'), '1');
  assert.equal(url.hash, '#events');
  assert.deepEqual(readExplorerState(url.searchParams, industries), state);
  assert.equal(explorerUrl(url.href, { topic: 'all', query: '' }), '/admin/demo?samples=1#events');
  assert.deepEqual(readExplorerState(new URLSearchParams('topic=removed&q=note'), industries), { topic: 'all', query: 'note' });
});

test('search applies all words and topic to the full listing before pagination', () => {
  const entries = Array.from({ length: PAGE_SIZE + 1 }, (_, index) => ({ title: index === PAGE_SIZE ? 'Research circle' : 'Office hours', industries: [index === 0 ? 'tech' : 'design'] }));
  const groups = [{ id: 'events', entries }, { id: 'newsletter', entries: [] }];
  const result = filterEntries(groups, industries, 'design', 'product RESEARCH');
  assert.deepEqual(result.map(({ entries }) => entries), [[entries[PAGE_SIZE]], []]);
  assert.equal(filterEntries(groups, industries, 'tech', 'research')[0].entries.length, 0);
  assert.equal(selectFeaturedMeet(groups), entries[0]);
  assert.equal(selectFeaturedMeet([{ id: 'events', entries: [] }, { id: 'newsletter', entries }]), null);
});
