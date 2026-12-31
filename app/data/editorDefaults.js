import { homeCopy } from './homeCopy.mjs';
import { formats, roadmap } from './community';
import { contentTypes } from '../lib/contentSchema.mjs';

export const defaultBenefits = [
  ['01', 'L — Learn', 'Learn from experts and one another.'],
  ['02', 'E — Explore', 'Explore emerging ideas, technologies, and possibilities.'],
  ['03', 'A — Apply', 'Apply knowledge in practical, real-world contexts.'],
  ['04', 'P — Progress', 'Progress together as a community.'],
];

const entry = (type, slot, data) => ({ type, slot, data, status: 'default' });
export const editableDefaults = [
  ...Object.keys(contentTypes.copy.slots).map((slot) => entry('copy', slot, { text: homeCopy[slot] })),
  ...defaultBenefits.map(([slot, title, text]) => entry('benefits', slot, { title, text })),
  ...formats.map(({ id, title, text, prompt }) => entry('formats', id, { title, text, prompt })),
  ...roadmap.map(({ quarter, title, text }) => entry('roadmap', quarter, { title, text })),
];
