import { randomUUID } from 'node:crypto';
import { adminConfig, SESSION_COOKIE, verifyAdminSession } from '../../../lib/firebaseAdmin';
import { cmsEnabled } from '../../../lib/contentStore';
import { matchesOrigin } from '../../../lib/adminPolicy.mjs';
import { matchesMedia, mediaTypes, readMedia, safeFileName } from '../../../lib/contentMedia.mjs';
import { mediaEnabled, saveMedia, serveMedia } from '../../../lib/mediaStore';

export const runtime = 'nodejs';
const json = (body, status) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function handle(request) {
  const config = adminConfig();
  if (!cmsEnabled() || !mediaEnabled() || !config) return json({ error: 'Media storage is not configured.' }, 503);
  if (request.method === 'POST' && !matchesOrigin(request, config.origin)) return json({ error: 'Request origin is not allowed.' }, 403);
  if (!(await verifyAdminSession(config, request.cookies.get(SESSION_COOKIE)?.value))) return json({ error: 'Sign in as an approved admin.' }, 401);
  const params = new URL(request.url).searchParams;
  if (request.method === 'GET') return serveMedia(config.projectId, params.get('id'), params.get('name'));
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  const spec = Object.hasOwn(mediaTypes, type) && mediaTypes[type];
  if (!spec) return json({ error: 'Choose a JPEG, PNG, WebP, PDF or UTF-8 text file.' }, 415);
  try {
    const bytes = await readMedia(request);
    if (!bytes) return json({ error: 'Files must be 4 MiB or smaller.' }, 413);
    if (!matchesMedia(type, bytes)) return json({ error: 'The file contents do not match the selected type.' }, 415);
    const id = `${randomUUID()}.${spec.extension}`;
    await saveMedia(config.projectId, id, bytes, type);
    return json({ id, name: safeFileName(params.get('name'), spec.extension) }, 201);
  } catch (error) {
    console.error('WINLEAP media upload failed:', error?.code ?? 'unknown');
    return json({ error: 'Unable to upload the file. Please try again.' }, 503);
  }
}

export const GET = handle;
export const POST = handle;
