import { adminConfig, SESSION_COOKIE, verifyAdminSession } from '../../../lib/firebaseAdmin';
import { cmsEnabled, contentStore } from '../../../lib/contentStore';
import { createContentHandler } from '../../../lib/contentApi.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const handle = createContentHandler({
  enabled: cmsEnabled,
  configFor: adminConfig,
  verify: (config, request) => verifyAdminSession(config, request.cookies.get(SESSION_COOKIE)?.value),
  storeFor: contentStore,
  onError: (error) => console.error('WINLEAP admin content request failed:', error?.code ?? 'unknown'),
});

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
