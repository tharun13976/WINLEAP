import { validateContent } from './contentSchema.mjs';

export function editorPreview(records, form) {
  if (!form) return { content: { mode: 'published', records } };
  const { value, error } = validateContent({ ...form, status: 'published' });
  if (error) return { error };
  let id = form.id ?? 'preview-entry';
  if (!form.id) while (records.some((entry) => entry.id === id)) id += '-new';
  const index = records.findIndex((entry) => entry.id === id || (value.slot && entry.type === value.type && entry.slot === value.slot));
  const next = [...records];
  if (index < 0) next.unshift({ ...value, id });
  else next[index] = { ...value, id: next[index].id };
  return { content: { mode: 'published', records: next } };
}
