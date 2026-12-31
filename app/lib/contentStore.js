import 'server-only';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { firebaseAdminApp } from './firebaseAdmin';
import { validateContent } from './contentSchema.mjs';

export const cmsEnabled = () => process.env.WINLEAP_CMS_ENABLED === 'true';
const collectionFor = (projectId) => getFirestore(firebaseAdminApp(projectId)).collection('winleapContent');

export function contentStore(projectId) {
  const collection = collectionFor(projectId);
  return {
    async get(id) {
      const doc = await collection.doc(id).get();
      return doc.exists ? validateContent(doc.data()).value : null;
    },
    async list(publishedOnly = false) {
      const query = publishedOnly ? collection.where('status', '==', 'published') : collection;
      const snapshot = await query.get();
      return snapshot.docs.map((doc) => {
        const raw = doc.data();
        const { value } = validateContent(raw);
        return value && { id: doc.id, ...value, updatedAt: raw.updatedAt?.toDate?.().toISOString() ?? '' };
      }).filter((record) => record && (!publishedOnly || record.status === 'published'))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
    },
    async create(value, uid) {
      const doc = value.slot ? collection.doc(`${value.type}_${value.slot}`) : collection.doc();
      await doc.create({ ...value, createdBy: uid, updatedBy: uid, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      return doc.id;
    },
    async update(id, value, uid) {
      const doc = collection.doc(id);
      return collection.firestore.runTransaction(async (transaction) => {
        const existing = await transaction.get(doc);
        if (!existing.exists) return 'missing';
        if (existing.get('type') !== value.type || (existing.get('slot') ?? '') !== value.slot) return 'identity';
        transaction.update(doc, { ...value, updatedBy: uid, updatedAt: FieldValue.serverTimestamp() });
        return 'ok';
      });
    },
    async remove(id) {
      const doc = collection.doc(id);
      return collection.firestore.runTransaction(async (transaction) => {
        if (!(await transaction.get(doc)).exists) return false;
        transaction.delete(doc);
        return true;
      });
    },
  };
}

export const samplePreviewEnabled = () => !cmsEnabled() && process.env.WINLEAP_SAMPLE_PREVIEW === 'true';

export async function loadPublicContent({ showSamples = false } = {}) {
  if (!cmsEnabled()) return { mode: showSamples && samplePreviewEnabled() ? 'preview' : 'empty', records: [] };
  let timer;
  try {
    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    if (!projectId) throw new Error('Missing project ID');
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Firestore deadline')), 4500);
    });
    return { mode: 'published', records: await Promise.race([contentStore(projectId).list(true), deadline]) };
  } catch (error) {
    console.error('WINLEAP public content read failed:', error?.code ?? 'unavailable');
    return { mode: 'unavailable', records: [] };
  } finally {
    clearTimeout(timer);
  }
}
