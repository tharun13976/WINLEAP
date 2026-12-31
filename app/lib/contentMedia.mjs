export const mediaTypes = {
  'image/jpeg': { kind: 'cover', extension: 'jpg' },
  'image/png': { kind: 'cover', extension: 'png' },
  'image/webp': { kind: 'cover', extension: 'webp' },
  'application/pdf': { kind: 'attachment', extension: 'pdf' },
  'text/plain': { kind: 'attachment', extension: 'txt' },
};
export const maxMediaBytes = 4 * 1024 * 1024;
export const validMediaId = (value) => typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(?:jpg|png|webp|pdf|txt)$/.test(value);
export const mediaTypeFor = (id) => validMediaId(id) && Object.entries(mediaTypes).find(([, spec]) => id.endsWith(`.${spec.extension}`));
export const safeFileName = (name, extension) => `${(typeof name === 'string' ? name : '').replace(/\.[^.]*$/, '').replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 80) || 'download'}.${extension}`;

export function matchesMedia(type, bytes) {
  const ascii = (offset, text) => [...text].every((char, i) => bytes[offset + i] === char.charCodeAt(0));
  if (type === 'image/jpeg') return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === 'image/png') return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => bytes[i] === byte);
  if (type === 'image/webp') return ascii(0, 'RIFF') && ascii(8, 'WEBP');
  if (type === 'application/pdf') return ascii(0, '%PDF-');
  if (type === 'text/plain') {
    try { return bytes.length > 0 && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); } catch { return false; }
  }
  return false;
}

export async function readMedia(request) {
  if (Number(request.headers.get('content-length')) > maxMediaBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxMediaBytes) { void reader.cancel().catch(() => {}); return null; }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return bytes;
  } finally { reader.releaseLock(); }
}
