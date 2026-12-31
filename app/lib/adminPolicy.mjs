export const SESSION_SECONDS = 60 * 60 * 8;

export function isAllowedAdmin(user, allowedUids) {
  const uids = (allowedUids ?? '').split(',').map((uid) => uid.trim()).filter(Boolean);
  return Boolean(user?.uid && user.email_verified === true &&
    user.firebase?.sign_in_provider === 'google.com' && uids.includes(user.uid));
}

export function isRecentSignIn(authTime, now = Date.now() / 1000) {
  return Number.isFinite(authTime) && authTime <= now && now - authTime <= 300;
}

export function matchesOrigin(request, siteOrigin) {
  return Boolean(siteOrigin && request.headers.get('origin') === siteOrigin);
}
