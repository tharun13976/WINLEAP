import { NextResponse } from 'next/server';
import { adminConfig, cookieOptions, firebaseAdminAuth, SESSION_COOKIE } from '../../../lib/firebaseAdmin';
import { isAllowedAdmin, isRecentSignIn, matchesOrigin, SESSION_SECONDS } from '../../../lib/adminPolicy.mjs';

export const runtime = 'nodejs';

function json(body, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  const config = adminConfig();
  if (!config) return json({ error: 'Admin access is not configured.' }, 503);
  if (!matchesOrigin(request, config.origin)) return json({ error: 'Request origin is not allowed.' }, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return json({ error: 'Expected JSON.' }, 415);
  }

  let token;
  try {
    token = (await request.json())?.idToken;
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  if (typeof token !== 'string' || !token || token.length > 16384) return json({ error: 'Invalid token.' }, 400);

  try {
    const auth = firebaseAdminAuth(config.projectId);
    const user = await auth.verifyIdToken(token, true);
    if (!isRecentSignIn(user.auth_time)) return json({ error: 'Sign in again with Google.' }, 401);
    if (!isAllowedAdmin(user, config.allowedUids)) return json({ error: 'This Google account is not authorized for admin access.' }, 403);
    const session = await auth.createSessionCookie(token, { expiresIn: SESSION_SECONDS * 1000 });
    const response = json({ ok: true });
    response.cookies.set(SESSION_COOKIE, session, cookieOptions(config));
    return response;
  } catch (error) {
    const code = error?.code;
    if (['auth/argument-error', 'auth/invalid-id-token', 'auth/id-token-expired', 'auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found'].includes(code)) {
      return json({ error: 'Sign-in could not be verified. Try signing in again.' }, 401);
    }
    console.error('WINLEAP admin session creation failed:', code || 'unknown');
    return json({ error: 'Admin sign-in is temporarily unavailable.' }, 503);
  }
}

export async function DELETE(request) {
  const config = adminConfig();
  if (!config) return json({ error: 'Admin access is not configured.' }, 503);
  if (!matchesOrigin(request, config.origin)) return json({ error: 'Request origin is not allowed.' }, 403);
  const response = json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', cookieOptions(config, 0));
  return response;
}
