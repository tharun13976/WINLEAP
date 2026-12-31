import { matchesOrigin } from './adminPolicy.mjs';
import { validContentId, validateContent } from './contentSchema.mjs';

const maxBody = 16384;
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function readBody(request) {
  const reader = request.body?.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    if (!reader) throw new Error();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBody) {
        void reader.cancel().catch(() => {});
        return { response: json({ error: 'Request is too large.' }, 413) };
      }
      text += decoder.decode(value, { stream: true });
    }
    return { body: JSON.parse(text + decoder.decode()) };
  } catch {
    return { response: json({ error: 'Invalid JSON request.' }, 400) };
  } finally {
    reader?.releaseLock();
  }
}

export function createContentHandler({ enabled, configFor, verify, storeFor, onError }) {
  return async function handle(request) {
    if (!enabled()) return json({ error: 'The live content editor is disabled. Ask the site owner to enable the CMS.' }, 503);
    const config = configFor();
    if (!config) return json({ error: 'Live admin sign-in is not configured. Ask the site owner to finish Firebase setup.' }, 503);
    const method = request.method;
    if (method !== 'GET' && !matchesOrigin(request, config.origin)) return json({ error: 'Request origin is not allowed.' }, 403);
    try {
      const user = await verify(config, request);
      if (!user) return json({ error: 'An approved admin session is required. Please sign in again.' }, 401);
      const id = new URL(request.url).searchParams.get('id');
      if (['PATCH', 'DELETE'].includes(method) && !validContentId(id)) return json({ error: 'Invalid content ID.' }, 400);
      if (method === 'GET') return json({ records: await storeFor(config.projectId).list() });
      if (method === 'DELETE') {
        return (await storeFor(config.projectId).remove(id)) ? json({ ok: true }) : json({ error: 'Content not found.' }, 404);
      }
      if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return json({ error: 'Expected JSON.' }, 415);
      const { body, response } = await readBody(request);
      if (response) return response;
      const { value, error } = validateContent(body);
      if (error) return json({ error }, 400);
      const store = storeFor(config.projectId);
      if (method === 'POST') return json({ id: await store.create(value, user.uid) }, 201);
      const result = await store.update(id, value, user.uid);
      if (result === 'missing') return json({ error: 'Content not found.' }, 404);
      if (result === 'identity') return json({ error: 'The content type and slot cannot be changed.' }, 409);
      return json({ id });
    } catch (error) {
      if (method === 'POST' && (error?.code === 6 || error?.code === 'already-exists')) return json({ error: 'This slot already has a record. Reload the list and edit that record.' }, 409);
      onError(error);
      return json({ error: 'Content storage is temporarily unavailable.' }, 503);
    }
  };
}
