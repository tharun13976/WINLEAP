import { industries as legacyTopics } from '../data/industries.mjs';

// Legacy labels only apply to older records that still reference those IDs.
export function contentTopics(records) {
  const used = new Set(records.flatMap(({ data }) => data.industries ?? []));
  const topics = new Map(legacyTopics.filter(({ id }) => used.has(id)).map((topic) => [topic.id, topic]));
  for (const { id, type, status, data } of records) {
    if (type === 'topics' && status === 'published' && id !== 'all') topics.set(id, { id, label: data.title });
  }
  return [...topics.values()].sort((a, b) => a.label.localeCompare(b.label) || a.id.localeCompare(b.id));
}

const groupTypes = { events: 'events', 'past-meets': 'recaps', newsletter: 'newsletters' };
const groupMotifs = { events: ['circles', 'lilac'], recaps: ['workshops', 'lime'], newsletters: ['talks', 'peach'] };

const mediaUrl = (id, kind) => `/api/media?entry=${encodeURIComponent(id)}&kind=${kind}`;

export function publishedMedia(record, kind) {
  return record?.status === 'published' && ['cover', 'attachment'].includes(kind) ? record.data[kind] : null;
}

export function applyPublicContent(defaults, { mode, records }, resolveMedia = (recordId, kind) => mediaUrl(recordId, kind)) {
  if (mode === 'preview') return defaults;
  const published = mode === 'published' ? records.filter(({ status }) => status === 'published') : [];
  const items = (type) => published.filter((record) => record.type === type);
  const overrides = (type) => new Map(items(type).map(({ slot, data }) => [slot, data]));
  const copy = { ...defaults.copy, ...Object.fromEntries(items('copy').map(({ slot, data }) => [slot, data.text])) };
  const benefits = overrides('benefits');
  const formats = overrides('formats');
  const roadmap = overrides('roadmap');
  const industries = contentTopics(published);
  const visibleTopicIds = new Set(industries.map(({ id }) => id));
  return {
    copy, industries,
    benefits: defaults.benefits.map(([slot, title, text]) => [slot, benefits.get(slot)?.title ?? title, benefits.get(slot)?.text ?? text]),
    formats: defaults.formats.map((item) => ({ ...item, ...formats.get(item.id) })),
    roadmap: defaults.roadmap.map((item) => ({ ...item, ...roadmap.get(item.quarter) })),
    groups: defaults.groups.map((group) => {
      const type = groupTypes[group.id];
      const [motif, theme] = groupMotifs[type];
      return {
        ...group,
        title: copy[`${type}Title`],
        intro: copy[`${type}Intro`],
        entries: items(type).map(({ id, data: { imagePath, imageAlt, cover, attachment, ...data } }) => {
          const coverUrl = cover && resolveMedia(id, 'cover', cover.id);
          const attachmentUrl = attachment && resolveMedia(id, 'attachment', attachment.id, attachment.name);
          return {
            ...data, id, motif, theme, industries: (data.industries ?? []).filter((topic) => visibleTopicIds.has(topic)),
            ...(coverUrl ? { image: { src: coverUrl, alt: cover.alt } } : imagePath ? { image: { src: imagePath, alt: imageAlt } } : {}),
            ...(attachmentUrl && { attachment: { url: attachmentUrl, name: attachment.name } }),
          };
        }),
      };
    }),
    honourees: items('honours').map(({ id, data }) => ({ id, ...data })),
    socialLinks: items('socials').map(({ id, data }) => ({ id, ...data })),
  };
}
