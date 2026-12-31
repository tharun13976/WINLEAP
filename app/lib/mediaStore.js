import 'server-only';
import { getStorage } from 'firebase-admin/storage';
import { firebaseAdminApp } from './firebaseAdmin';
import { mediaTypeFor, safeFileName } from './contentMedia.mjs';

export const mediaEnabled = () => Boolean(process.env.FIREBASE_STORAGE_BUCKET?.trim());
const mediaFile = (projectId, id) => getStorage(firebaseAdminApp(projectId))
  .bucket(process.env.FIREBASE_STORAGE_BUCKET.trim()).file(`winleap-media/${id}`);

export async function saveMedia(projectId, id, bytes, type) {
  await mediaFile(projectId, id).save(Buffer.from(bytes), {
    resumable: false, contentType: type, preconditionOpts: { ifGenerationMatch: 0 },
  });
}

export async function serveMedia(projectId, id, name) {
  const match = mediaTypeFor(id);
  if (!match) return new Response(null, { status: 404 });
  const [type, spec] = match;
  try {
    const [bytes] = await mediaFile(projectId, id).download();
    return new Response(new Uint8Array(bytes), { headers: {
      'Content-Type': type,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Content-Disposition': spec.kind === 'cover' ? 'inline' : `attachment; filename="${safeFileName(name, spec.extension)}"`,
    } });
  } catch (error) {
    if (Number(error.code) === 404) return new Response(null, { status: 404 });
    console.error('WINLEAP media read failed:', error?.code ?? 'unknown');
    return new Response(null, { status: 503 });
  }
}
