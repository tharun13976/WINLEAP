export const PAGE_SIZE = 6;

export function readExplorerState(params, industries) {
  const topic = params?.get('topic');
  return {
    query: params?.get('q') ?? '',
    topic: industries.some(({ id }) => id === topic) ? topic : 'all',
  };
}

export function explorerUrl(href, { topic, query }) {
  const url = new URL(href);
  if (topic !== 'all') url.searchParams.set('topic', topic);
  else url.searchParams.delete('topic');
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  return `${url.pathname}${url.search}${url.hash}`;
}

export function selectFeaturedMeet(groups) {
  return groups.find(({ id }) => id === 'events')?.entries[0] ?? null;
}
