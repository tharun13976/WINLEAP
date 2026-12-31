import { homeCopy } from '../data/homeCopy.mjs';
import { mediaTypeFor, safeFileName } from './contentMedia.mjs';

const field = (label, max, type = 'text', optional = false) => ({ label, max, type, optional });
const title = field('Title', 120);
const description = field('Description', 1500, 'textarea');
const link = field('HTTPS link', 500, 'url', true);
const entries = {
  title, description,
  format: field('Format / issue label', 80),
  date: field('Display date (include the year)', 60, 'text', true),
  industries: { label: 'Industries', type: 'industries' },
  url: link,
  linkText: field('Link label', 60, 'text', true),
};
const copyLabels = {
  eyebrow: 'Hero label', heroTitle: 'Hero title', heroAccent: 'Hero accent line', heroIntro: 'Hero introduction',
  eventsAction: 'Events button', communityAction: 'Community button', communityTitle: 'Community title', communityIntro: 'Community introduction',
  formatsTitle: 'Meet formats title', formatsIntro: 'Meet formats introduction', eventsTitle: 'Events title', eventsIntro: 'Events introduction',
  recapsTitle: 'Recaps title', recapsIntro: 'Recaps introduction', newslettersTitle: 'Newsletter title', newslettersIntro: 'Newsletter introduction',
  roadmapTitle: 'Roadmap title', roadmapIntro: 'Roadmap introduction', honoursTitle: 'Honour wall title', honoursIntro: 'Honour wall introduction',
  footerTagline: 'Footer tagline', socialsTitle: 'Social links heading',
};
const slots = (pairs) => Object.fromEntries(pairs);
export const contentTypes = {
  topics: { label: 'Topics', fields: { title: field('Topic name', 60) } },
  events: { label: 'Upcoming events', fields: entries },
  recaps: { label: 'Past meets & snapshots', fields: { ...entries, imagePath: field('Approved image path (under /meetings/)', 220, 'text', true), imageAlt: field('Image alt text', 180, 'text', true) } },
  newsletters: { label: 'Newsletters', fields: entries },
  honours: { label: 'Honour wall', fields: { name: field('Name', 100), role: field('Role', 150) } },
  socials: { label: 'Social links', fields: { label: field('Platform', 60), url: { ...link, optional: false } } },
  copy: { label: 'Homepage copy', slots: copyLabels, fields: { text: field('Replacement text', 1500, 'textarea') } },
  benefits: { label: 'Benefits', slots: slots([['01', 'Benefit 1'], ['02', 'Benefit 2'], ['03', 'Benefit 3'], ['04', 'Benefit 4']]), fields: { title, text: description } },
  formats: { label: 'Meet formats', slots: slots([['circles', 'Conversation circles'], ['workshops', 'Workshops'], ['talks', 'Guest talks']]), fields: { title, text: description, prompt: field('Participation tip', 300, 'textarea') } },
  roadmap: { label: 'Roadmap', slots: slots([['Q1', 'Quarter 1'], ['Q2', 'Quarter 2'], ['Q3', 'Quarter 3'], ['Q4', 'Quarter 4']]), fields: { title, text: description } },
};

export const validContentId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id);
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
export const validTopicId = (id) => validContentId(id) && id !== 'all';
const invalid = (error) => ({ error });

export function validateContent(input) {
  if (!isObject(input) || typeof input.type !== 'string' || !Object.hasOwn(contentTypes, input.type)) return invalid('Choose a content type.');
  const { type, status, slot = '', data } = input;
  const definition = contentTypes[type];
  if (!['draft', 'published'].includes(status)) return invalid('Choose Draft or Published.');
  if (typeof slot !== 'string' || (definition.slots ? !Object.hasOwn(definition.slots, slot) : slot !== '')) return invalid('Choose a valid page slot.');
  if (!isObject(data)) return invalid('Enter the content fields.');
  const fields = {};
  for (const [key, spec] of Object.entries(definition.fields)) {
    const raw = data[key];
    if (spec.type === 'industries') {
      const tags = raw ?? [];
      if (!Array.isArray(tags) || tags.length > 20 || !tags.every(validTopicId)) return invalid('Choose up to 20 valid topics.');
      fields[key] = [...new Set(tags)];
      continue;
    }
    if (raw !== undefined && typeof raw !== 'string') return invalid(`${spec.label} must be text.`);
    const value = raw?.trim() ?? '';
    const max = type === 'copy' && Object.hasOwn(homeCopy, slot) && !slot.endsWith('Intro') ? 120 : spec.max;
    if ((!spec.optional && !value) || value.length > max) return invalid(`${spec.label} must ${spec.optional ? 'be at most' : 'contain 1 to'} ${max} characters.`);
    if (value && spec.type === 'url') {
      try {
        const url = new URL(value);
        if (!/^https:\/\//i.test(value) || url.protocol !== 'https:' || url.username || url.password || /\s/.test(value)) throw new Error();
      } catch {
        return invalid(`${spec.label} must be a valid HTTPS URL without credentials.`);
      }
    }
    fields[key] = value;
  }
  if (['events', 'recaps', 'newsletters'].includes(type)) {
    if (data.cover != null) {
      const alt = typeof data.cover.alt === 'string' ? data.cover.alt.trim() : '';
      if (mediaTypeFor(data.cover.id)?.[1]?.kind !== 'cover' || !alt || alt.length > 180) return invalid('Upload a supported cover image and provide alt text (1–180 characters).');
      fields.cover = { id: data.cover.id, alt };
    }
    if (data.attachment != null) {
      const spec = mediaTypeFor(data.attachment.id)?.[1];
      if (spec?.kind !== 'attachment') return invalid('Choose a supported attachment.');
      fields.attachment = { id: data.attachment.id, name: safeFileName(data.attachment.name, spec.extension) };
    }
  }
  if (fields.imagePath && !/^\/meetings\/(?:[\w-]+\/)*[\w-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(fields.imagePath)) return invalid('Use an approved image path such as /meetings/meet.jpg.');
  if (Boolean(fields.imagePath) !== Boolean(fields.imageAlt)) return invalid('Enter both an image path and descriptive alt text, or leave both blank.');
  if (fields.linkText && !fields.url) return invalid('Enter a link URL when using a link label.');
  return { value: { type, slot, status, data: fields } };
}
