import { cmsEnabled, contentStore } from '../../lib/contentStore';
import { validContentId } from '../../lib/contentSchema.mjs';
import { mediaEnabled, serveMedia } from '../../lib/mediaStore';
import { publishedMedia } from '../../lib/publicContent.mjs';

export const runtime = 'nodejs';
const empty = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET(request) {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const params = new URL(request.url).searchParams;
  const entry = params.get('entry');
  const kind = params.get('kind');
  if (!cmsEnabled() || !mediaEnabled() || !projectId || !validContentId(entry) || !['cover', 'attachment'].includes(kind)) return empty(404);
  try {
    const media = publishedMedia(await contentStore(projectId).get(entry), kind);
    return media ? await serveMedia(projectId, media.id, media.name) : empty(404);
  } catch (error) {
    console.error('WINLEAP public media request failed:', error?.code ?? 'unknown');
    return empty(503);
  }
}
