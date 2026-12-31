# Firebase Google sign-in for WINLEAP admin

## 1. Set up Firebase

1. In [Firebase Console](https://console.firebase.google.com/), create or select a staging project. Under **Project settings → Your apps**, register a **Web** app. Copy `apiKey`, `authDomain`, `projectId` and `appId` from the web configuration. No Hosting, Firestore, or Storage is required for sign-in alone. The optional [content editor](content-editor.md) requires Firestore.
2. Under **Authentication → Sign-in method**, enable **Google**, choose a support email, and save. Under **Authentication → Settings → Authorized domains**, add `localhost` for local use and the actual staging/preview hostname for remote testing (hostname only, no scheme or port). If using a restricted Google OAuth consent configuration, make sure the test account is eligible.
3. In **Project settings → Service accounts**, arrange Application Default Credentials for the Next.js server. Prefer a managed workload identity/service account in production; ensure it has the Firebase Authentication permissions needed to read users and create session cookies. For local development, if your organization allows service-account keys, save the credentials JSON outside the repository in a private location and set its absolute path as `GOOGLE_APPLICATION_CREDENTIALS`. Do not upload, commit, or paste the key. If exposed, revoke and replace it.

## 2. Approve the first administrator

Create `.env.local` from `.env.example` if it doesn't already exist. Enter the Firebase web values in the `NEXT_PUBLIC_FIREBASE_*` fields; these are public identifiers, visible in the browser. Set `FIREBASE_PROJECT_ID` to the same project ID, and `APP_ORIGIN` to the exact browser origin, such as `http://localhost:3000` or `https://staging.your-domain.example`, without a trailing slash. Only loopback may use HTTP. Put approved Firebase Authentication UIDs (not Google emails) in the server-only `ADMIN_ALLOWED_UIDS`, comma separated. Do not set a `NEXT_PUBLIC_` prefix for credentials or the allowlist.

If the first admin has never signed in: set `ADMIN_ALLOWED_UIDS=setup-pending` temporarily and restart. Open `/admin` directly in a browser tab, click **Continue with Google**, and select the intended owner account. Firebase can create the user, but WINLEAP refuses access. In **Authentication → Users**, verify the intended Google account and copy its Firebase UID. Replace `setup-pending` with that UID; restart and sign in again. An account appearing in Firebase does not grant it access. For production, set variables on the host; rebuild when public configuration changes. Use a separate staging project and approved admin list rather than sharing production credentials.

## 3. How it works

- `/admin` shows sign-in or the authorized dashboard. The browser uses Firebase's Google popup with in-memory persistence and exchanges its ID token at `POST /api/admin/session`.
- The server checks the configured origin, verifies the token with the Firebase Admin SDK, and requires a recent Google sign-in, verified email, and allowed UID. It issues an eight-hour session cookie with `HttpOnly`, `SameSite=Lax`, and `Secure` on HTTPS.
- The server checks every admin page load using the cookie, checks revocation and the current allowlist, and does not render dashboard content on failure. Sign-out (`DELETE /api/admin/session`) clears the current browser cookie; it does not sign out other devices. To remove access, remove the UID and restart or redeploy, and use Firebase's session revocation/account controls as appropriate.
- Future privileged routes and actions must use the same server session verification and protect state-changing requests. Never authorize based on a client button, an email string, or an assumed hidden URL. The [Firestore content editor](content-editor.md) uses this same server-side verification for each privileged read and write.

## 4. End-to-end acceptance checklist

Before opening the browser, run `node --test test/admin-policy.test.mjs` and `npm run build` from the project root. These local checks do not exercise the Google popup or contact Firebase.

- [ ] A state-changing request from a different origin is rejected without creating or clearing a session.
- [ ] With no configuration: `/` loads; `/admin` says sign-in is not configured; session requests fail closed.
- [ ] With configuration: a signed-out browser sees only sign-in; a different Google account receives an authorization error, with no session cookie issued.
- [ ] Approved account can sign in; reload `/admin` and confirm access persists. On HTTPS check cookie attributes in browser developer tools without copying its value.
- [ ] Sign out, reload, and confirm the dashboard is no longer shown. Test an expired or revoked session on staging; the next request must show sign-in.
- [ ] Remove an admin UID while keeping another approved UID configured, restart, and confirm the old session no longer grants access. Restore access only if approved.
- [ ] Confirm login errors are usable for keyboard/screen-reader users, and test a narrow screen and a fresh browser profile.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Admin not configured | Required fields, matching Firebase project IDs, exact `APP_ORIGIN`, then restart/rebuild. |
| Popup blocked or closed | Allow popups and use a full browser tab rather than an embedded preview. |
| Unauthorized domain | Add the actual hostname used by the browser under Firebase Authorized domains. |
| Request origin not allowed | Match protocol, hostname and port exactly in `APP_ORIGIN`. Do not add permissive CORS. |
| Not authorized | Verify the UID copied from the same Firebase project and that the chosen account used Google. |
| Temporarily unavailable | Check private server logs for the error code; verify server credential availability, project, permissions, and connectivity. Do not log tokens. |

References: [Firebase Google sign-in](https://firebase.google.com/docs/auth/web/google-signin), [session cookies](https://firebase.google.com/docs/auth/admin/manage-cookies), [Admin SDK setup](https://firebase.google.com/docs/admin/setup).
