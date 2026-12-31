import { validContentId, validateContent } from '../../lib/contentSchema.mjs';

export function normalizeSandboxRecords(records) {
  const entries = new Map();
  if (Array.isArray(records)) {
    for (const entry of records) {
      if (!validContentId(entry?.id)) continue;
      const { value } = validateContent(entry);
      if (value) entries.set(entry.id, { ...value, id: entry.id });
    }
  }
  return [...entries.values()];
}

export function editSandboxRecords(records, method, id, payload, newId) {
  const previous = records.find((record) => record.id === id);
  if (method === 'DELETE') {
    if (!previous) throw new Error('Content not found.');
    return { records: records.filter((record) => record.id !== id), response: { ok: true } };
  }
  const { value, error } = validateContent(payload);
  if (error) throw new Error(error);
  if (method === 'PATCH') {
    if (!previous) throw new Error('Content not found.');
    if (previous.type !== value.type || previous.slot !== value.slot) throw new Error('The content type and slot cannot be changed.');
  } else if (method === 'POST') {
    if (value.slot && records.some((entry) => entry.type === value.type && entry.slot === value.slot)) throw new Error('This slot already has an entry.');
    id = newId();
  } else {
    throw new Error('Unsupported sandbox operation.');
  }
  return { records: [{ ...value, id }, ...records.filter((record) => record.id !== id)], response: { id } };
}
