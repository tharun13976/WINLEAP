import 'server-only';
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { isAllowedAdmin, SESSION_SECONDS } from './adminPolicy.mjs';

export const SESSION_COOKIE = 'winleap_admin_session';

export function adminConfig() {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const allowedUids = process.env.ADMIN_ALLOWED_UIDS;
  const origin = process.env.APP_ORIGIN;
  if (!projectId || !allowedUids?.split(',').some((uid) => uid.trim()) || !origin) return null;
  try {
    const url = new URL(origin);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.origin !== origin || (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))) return null;
    return { projectId, allowedUids, origin, secure: url.protocol === 'https:' };
  } catch {
    return null;
  }
}

export function firebaseAdminApp(projectId) {
  const name = `winleap-admin-${projectId}`;
  return getApps().find((candidate) => candidate.name === name) ??
    initializeApp({ credential: applicationDefault(), projectId }, name);
}

export function firebaseAdminAuth(projectId) {
  return getAuth(firebaseAdminApp(projectId));
}

export function cookieOptions(config, maxAge = SESSION_SECONDS) {
  return { httpOnly: true, sameSite: 'lax', secure: config.secure, path: '/', maxAge };
}

// Reuse this on the server for every future privileged read or write.
export async function verifyAdminSession(config, session) {
  if (!config || !session) return null;
  try {
    const user = await firebaseAdminAuth(config.projectId).verifySessionCookie(session, true);
    return isAllowedAdmin(user, config.allowedUids) ? user : null;
  } catch {
    return null;
  }
}
