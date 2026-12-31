# Manage website content in `/admin`

## 1. Set up staging

1. Complete [Firebase Google sign-in setup](firebase-admin.md) and verify the approved and unapproved account cases. Use a separate Firebase project for production; app content lives in the project’s `winleapContent` collection in the default database.
2. In that staging project’s Firebase Console, create a **Cloud Firestore** database in **Native mode**, using a region appropriate for the deployment. Start in production (locked-down) mode. For a dedicated WINLEAP project, review and publish the deny-all client rules in [`firestore.rules`](../firestore.rules). If the database serves other apps, preserve their rules and ensure no matching rule grants client reads or writes to `winleapContent`. Never open client access to fix a server error.
3. Give the Next.js server’s existing Application Default Credentials identity Firestore read/write access in this project (for example, `roles/datastore.user` on a dedicated project), in addition to its existing Auth permissions. The Admin SDK uses IAM and does not use browser Firestore rules. Do not give Firebase web users IAM roles.
4. Set `WINLEAP_CMS_ENABLED=true` in `.env.local` or the host’s server environment and restart. When the flag is off, real listings are empty and optional sample preview is controlled separately (see [website guide](website.md#turn-sample-data-on-or-off)). Turning CMS on always hides sample listings, even when the database is empty.

## 2. Create, edit, publish, or delete

1. Visit `/admin` and sign in with an approved Google account. The dashboard opens directly to **Manage content**. Choose **Content type** to begin. Events, recaps, newsletters, confirmed invitees and social links can have multiple entries. Meet formats and roadmap use one entry per named page slot.
2. Enter the required fields. For events, recaps, and newsletters, optionally choose published topics. Dates are display text; include the year. Cards do not automatically expire or move to the archive. Add a valid HTTPS URL only for a real destination. For an approved meeting photo or handout, use **Images & files** below. An older recap may still use a developer-managed `/meetings/` path.
3. **Save draft** stores a private record. Select it from the list to edit it, then choose **Publish**. Reload `/` in a different browser profile and verify its text, links, search and industry filters. The public home reads current published records at request time; already-open pages need reloading. No sample records are copied automatically.
4. To update live content, open the published record, make changes and choose **Publish**. **Unpublish and save draft** takes the entry off the public site; the editor does not keep a separate live version while you edit a private revision. Unpublishing a page slot restores its built-in text.
5. Use **Delete entry → Confirm deletion** only when you intend to permanently remove it. For reversible removal, unpublish it instead. Confirm consent before publishing identifiable people or photos.

### Preview before publishing

- **Preview changes** displays the current entry, including unsaved edits, in the real homepage layout. It validates the entry, then shows it alongside published content without saving, publishing, or showing other drafts. For a live entry, this lets you review changes without taking the published version down.
- **Preview published site** shows the published records from the loaded content list. Use **Refresh** first if another admin recently changed content. **Back to editor** preserves your form and returns focus to the preview button.
- Live previews are inside the signed-in dashboard, not shareable public links. Draft media uses the existing authenticated media endpoint; demo media stays in the browser. Search and filters in this preview do not put terms in the URL.

### Manage topics

1. In **Manage content → Topics**, enter a topic name and choose **Publish**. It appears in the homepage topic strip and filters on reload, and in the editor’s topic picker. Draft topics aren’t shown in either location.
2. Open an event, recap, or newsletter, pick the topic, and publish the entry. Test that the public filter finds it. Topic names are searchable too.
3. Rename the topic from the same library entry to keep its existing links. Unpublishing or deleting a topic hides it and its tags from the site without removing any articles. If you republish the same topic record, its tags reappear. Deleting and creating a topic with the same name gives it a new ID. Older entries using original topic IDs retain their labels until you retag those entries; no migration is required.

### Edit existing homepage content

Choose **Meet formats** or **Roadmap**, then open an entry marked **Built-in**. Its current text is prefilled. Save a draft or publish an override; unpublishing or deleting the override restores the built-in version. **Homepage copy** and **Benefits** are no longer listed under **Content type**, in either `/admin` or `/admin/demo`. Existing overrides are not deleted or unpublished. Fictional preview listings are editable in `/admin/demo` only; they are never copied to live storage. In the real editor, create approved listings manually if they are not already in Firestore.

### Add images and downloadable files

1. In your staging Firebase project, create a Cloud Storage for Firebase bucket. Keep it private: no public IAM grants or client read/write rules. Grant the app's server identity object creation and read access to the intended bucket (separate from its Firestore permissions). Set `FIREBASE_STORAGE_BUCKET` to the exact bucket name without `gs://`, keep `WINLEAP_CMS_ENABLED=true`, and restart the app.
2. Open an event, recap, or newsletter in **Manage content**. In **Images & files**, choose one JPEG, PNG, or WebP cover and/or one PDF or TXT attachment, each up to 4 MiB. Check the cover preview, enter descriptive alt text, then save or publish. Existing recaps that reference files under `/meetings/` still work; a new cover takes precedence. Clear the old path and alt text to remove that fallback as well.
3. In staging, sign in as an approved admin, upload a cover and attachment, and save a draft. Confirm both are accessible in the editor but not to a signed-out visitor. Publish, reload `/`, and check that the image renders and the attachment downloads. Replace or remove each file, save, then unpublish and verify the public media URLs return 404. Also verify a disallowed format and a file over 4 MiB are rejected. Do not upload confidential material or files you are not authorized to publish.
4. In `/admin/demo`, the same controls save files only in this browser’s IndexedDB and never connect to Firebase.

Uploads are stored privately before an entry is saved. Removing or replacing an attachment, deleting an entry, or abandoning an edit does not delete its stored object. Back up the bucket alongside Firestore, and have the owner review unreferenced files before pruning; do not apply a bucket-wide automatic expiry to published assets. A previously downloaded copy cannot be recalled. Executable formats, SVG, archives, and office documents are not accepted by this uploader.

### Find and refresh existing entries

In **Manage content**, choose a content type, then search by title or page slot or narrow the list to **Draft** or **Published**. Search and status filters work on the loaded entries without making extra requests. Select an entry to open its fields in the editor (below the list on mobile), or choose **New entry** to begin another. After a save, the editor reloads the list and keeps the saved entry open.

Use **Refresh** to fetch the current list. If loading fails, the workspace shows an error and offers **Retry**. If a list was already loaded, it remains visible but cannot be edited until a retry succeeds. To verify the workflow in `/admin/demo`, search for `Sample draft`, open the matching entry, change its title and save it. Clear your search if the renamed entry no longer matches, then refresh and confirm the new title remains. The sandbox saves changes only in this browser profile and origin. In staging, repeat with a real admin session and confirm draft changes are not visible on `/`.

## 3. Data and endpoint reference

Each document has a `type`, optional named `slot` (empty for list entries), `status`, validated `data`, server timestamps, and the Firebase UIDs that created and last updated it. The public query selects only published rows and does not expose those UIDs. The editor is not an audit history; deletions are permanent and concurrent edits to the same record use the latest saved change. Default page structure, industry definitions, brand art, and navigation remain in code.

| Request | Result |
| --- | --- |
| `GET /api/admin/content` | `200` with `records`, including drafts |
| `POST /api/admin/content` | Creates an entry from JSON; `201` with its `id` |
| `PATCH /api/admin/content?id=ID` | Replaces editable fields/status; `200`; type and slot are immutable |
| `DELETE /api/admin/content?id=ID` | Permanently removes an entry; `200` |

Example JSON body for create or edit (no credentials):

```json
{"type":"events","slot":"","status":"draft","data":{"title":"Community workshop","format":"Workshop","description":"Bring one question to discuss.","industries":["education"]}}
```

Every operation verifies the approved admin session on the server. Writes must originate from the exact `APP_ORIGIN`. Responses are not cached. Errors include `400` for invalid fields, `401` for no approved session, `403` for a wrong origin, `404` for a missing record, `409` for slot/identity conflict, `413` for oversized payload, `415` for the wrong media type, and `503` if setup or storage is unavailable.

## 4. Verify and recover

- Run `node --test` and `npm run build` locally. Content tests use a stand-in repository, not Firebase.
- On staging, use an approved account to create a draft, verify it is absent publicly, publish it, change it, unpublish it and delete it. Check every type, one fixed slot, an approved recap image, mobile layout and keyboard form controls. Use a signed-out and an unapproved account to confirm they cannot list drafts or mutate records. Check that an empty CMS shows empty sections, not sample cards.
- If edits fail with a storage error, confirm the flag, Firestore database, environment project ID, server IAM, and the server’s Firebase error code. If the public page says listings are unavailable, fix Firestore rather than switching a live site to sample mode.
- Before rollout or bulk edits, arrange Firestore backups or managed export in the Firebase/Google Cloud console (availability depends on billing and permissions). Protect access, record the backup date and test restoration in a separate staging environment. For a single unwanted edit, re-enter the approved previous text and publish it; for an accidental deletion, recover from a backup or recreate from the approved source. A restore is an owner operation, not part of the web dashboard.

## Test the two views without Firebase

Set `WINLEAP_TEST_VIEW=true` in `.env.local` and run `npm run dev` (bind to `127.0.0.1` for local-only access). Open `/admin/demo` directly or choose **Open admin sandbox** on `/`. No Firebase account is needed. **Manage content** opens the same editor used by live admin, and **Return to public view** opens the unchanged homepage.

1. Enter a draft and choose **Preview changes** before saving. Return to the editor and confirm your fields are intact. Save the draft; it should be absent from **Preview published site**. Publish it in the sandbox and confirm it appears in that preview. Try changing a page slot or uploading a small cover and attachment, then reload and reopen the published preview. Unpublish or delete the entry and check it disappears. Verify `/` was never changed.
2. **Show sample data** switches to a separate workspace seeded with fictional listings. Switching back restores the workspace without samples. Entries and uploaded files are kept in IndexedDB for this browser profile and origin (hostname and port); they are not shared, backed up, or sent to Firebase. Clear this origin’s site data to erase both workspaces and their uploaded files. Use fictional or non-sensitive data only.
3. For release, build and run with `npm run build` and `npm start`; `/admin/demo` returns 404 even if the test flag is set. Confirm `/admin` still requires Firebase sign-in, then run the live staging checklist above. No sandbox entries are copied to the live CMS.
