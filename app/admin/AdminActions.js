'use client';

import { useState } from 'react';
import { getApps, initializeApp } from 'firebase/app';
import { browserPopupRedirectResolver, GoogleAuthProvider, initializeAuth, inMemoryPersistence, signInWithPopup, signOut } from 'firebase/auth';
import styles from './admin.module.css';

async function googleToken(config) {
  const name = 'winleap-web';
  const app = getApps().find((candidate) => candidate.name === name) ?? initializeApp(config, name);
  const auth = initializeAuth(app, { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver });
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    return await result.user.getIdToken();
  } finally {
    await signOut(auth);
  }
}

const googleErrors = {
  'auth/popup-blocked': 'Allow pop-ups for this site and try again.',
  'auth/popup-closed-by-user': 'The sign-in window was closed. Try again when ready.',
  'auth/unauthorized-domain': 'This hostname is not authorized in Firebase Authentication.',
  'auth/operation-not-allowed': 'Google sign-in must be enabled in the Firebase Console.',
};

export default function AdminActions({ mode, config }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signingIn = mode === 'signin';

  async function handleClick() {
    setBusy(true);
    setError('');
    try {
      const options = signingIn ? {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: await googleToken(config) }),
      } : { method: 'DELETE' };
      const response = await fetch('/api/admin/session', options);
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error || 'Admin access is unavailable. Try again.');
        setBusy(false);
        return;
      }
      window.location.reload();
    } catch (failure) {
      setError(googleErrors[failure?.code] || 'Could not complete the request. Try again.');
      setBusy(false);
    }
  }

  return <>
    <button type="button" className="button button-dark" disabled={busy} onClick={handleClick}>
      {busy ? (signingIn ? 'Signing in…' : 'Signing out…') : (signingIn ? 'Continue with Google' : 'Sign out')}
    </button>
    <p className={styles.status} role="status">{error}</p>
  </>;
}
