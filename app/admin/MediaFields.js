'use client';

import { maxMediaBytes, mediaTypes } from '../lib/contentMedia.mjs';
import styles from './admin.module.css';

export const adminMediaUrl = (id, name = '') => `/api/admin/media?id=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}`;
export async function uploadMedia(file) {
  const response = await fetch(`/api/admin/media?name=${encodeURIComponent(file.name)}`, {
    method: 'POST', headers: { 'Content-Type': file.type }, body: file,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.id) throw new Error(result?.error || 'The upload did not complete.');
  return result;
}

export default function MediaFields({ data, enabled, onUpload, onChange, source }) {
  return <fieldset className={styles.mediaFields}>
    <legend>Images & files</legend>
    <p className={styles.muted}>{enabled ? 'Add one cover image and one downloadable file. Each file can be up to 4 MiB.' : 'Uploads require a configured Firebase Storage bucket.'}</p>
    {['cover', 'attachment'].map((kind) => {
      const asset = data[kind];
      const cover = kind === 'cover';
      return <div key={kind} className={styles.mediaItem}>
        {asset && (cover ? <img src={source(asset.id)} alt={asset.alt || 'Cover preview'} /> : <a href={source(asset.id, asset.name)} download={asset.name}>{asset.name}</a>)}
        <label>{asset ? 'Replace' : 'Add'} {cover ? 'cover image (JPEG, PNG, WebP)' : 'attachment (PDF, TXT)'}
          <input type="file" disabled={!enabled} accept={Object.keys(mediaTypes).filter((type) => mediaTypes[type].kind === kind).join(',')} onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) onUpload(kind, file, maxMediaBytes);
          }} />
        </label>
        {cover && asset && <label>Image alt text<input required maxLength={180} value={asset.alt} onChange={(event) => onChange(kind, { ...asset, alt: event.target.value })} /></label>}
        {asset && <button type="button" className={styles.secondary} onClick={() => onChange(kind, null)}>Remove {cover ? 'image' : 'attachment'}</button>}
      </div>;
    })}
  </fieldset>;
}
