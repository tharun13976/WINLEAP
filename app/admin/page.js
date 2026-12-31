import { cookies } from 'next/headers';
import Link from 'next/link';
import CommunityHome from '../components/CommunityHome';
import { adminConfig, SESSION_COOKIE, verifyAdminSession } from '../lib/firebaseAdmin';
import AdminActions from './AdminActions';
import ContentEditor from './ContentEditor';
import { mediaEnabled } from '../lib/mediaStore';
import { cmsEnabled } from '../lib/contentStore';
import styles from './admin.module.css';

export const metadata = { title: 'Admin | WINLEAP', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const webConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export default async function AdminPage() {
  const config = adminConfig();
  const ready = config && config.projectId === webConfig.projectId && Object.values(webConfig).every(Boolean);
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  const user = ready ? await verifyAdminSession(config, session) : null;

  if (user) {
    const editing = cmsEnabled();
    return <CommunityHome management={(
      <section className={styles.workspace} aria-labelledby="admin-status">
        <Link className="text-link" href="/">← Public view</Link>
        <h2 id="admin-status">WINLEAP admin</h2>
        <p>Signed in as {user.email || 'an authorized administrator'}.</p>
        {!editing && <p>The content editor is disabled. Enable Firestore and configure the CMS to begin editing.</p>}
        <AdminActions mode="signout" />
        {editing && <ContentEditor uploadsEnabled={mediaEnabled()} />}
      </section>
    )} />;
  }

  return (
    <main className={styles.panel}>
      <Link className="text-link" href="/">← Back to WINLEAP</Link>
      <h1>WINLEAP admin</h1>
      <p>Community site administration.</p>
      <section className={styles.box} aria-labelledby="admin-status">
        {!ready ? <>
          <h2 id="admin-status">Admin sign-in is not configured</h2>
          <p>The public site is still available. Ask the site owner to finish Firebase setup.</p>
        </> : <>
          <h2 id="admin-status">Sign in to continue</h2>
          <p>Only approved WINLEAP administrators can continue.</p>
          <AdminActions mode="signin" config={webConfig} />
        </>}
      </section>
    </main>
  );
}
