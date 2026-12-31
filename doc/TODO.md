# WINLEAP to-do list

Work from top to bottom. Pick one task per  request. Check a box only after its acceptance check passes.

## Already in the codebase

- [x] Public community page: meet formats, search, industry filters, scroll animations, and sample content.
- [x] Firebase Google sign-in integration: server-verified session and approved-UID check.
- [x] Beginner setup, architecture, testing, and  handoff documentation.

## P0 — Get admin access working

- [ ] **AUTH-01 — Create a staging Firebase project.** Register a web app, enable Google, and add the test hostname. Done when the console shows Google enabled and the hostname authorized. Follow the [Firebase guide](firebase-admin.md).
- [ ] **AUTH-02 — Approve the first admin.** Set the web config and server config, copy a verified Google user's UID from Firebase Console, and restart. Done when `/admin` lets that user in and refuses a second, unlisted account.
- [ ] **AUTH-03 — Complete the auth acceptance checklist.** Test sign-out, refresh, stale and revoked sessions, unauthorized origin, and production cookie attributes. Record which environment and accounts were tested without recording tokens or credentials.

## P1 — Finish the public site

- [ ] **SITE-01 — Finish the design review.** The AIA New York-inspired theme and navigation are implemented (see [website guide](website.md#public-design-system)). Review on a physical touch device and at 200% browser zoom before closing. Check that grouped navigation, hero and featured meet are easy to reach, the topic row swipes, and keyboard users can reach the first newly shown card.
- [ ] **CONTENT-01 — Replace the fixtures.** Collect approved event dates, recaps, photos, newsletter issues, invitees, and social URLs; correct section intros. Done when no fictional entry is presented as real, actual links work, and every published photo has consent and alt text.
- [ ] **RELEASE-01 — Prepare a staging deployment.** Use a Node-capable host with HTTPS, scoped environment variables, and an approved Firebase domain. Done when the public page and both admin account cases pass in staging. Obtain owner approval before deploying publicly.

## P1 — Set up and verify the content dashboard

- [ ] **CMS-01 — Enable Firestore in staging.** The local preview has the sandbox enabled but no live Firebase/CMS configuration. Follow the [content editor guide](content-editor.md). Done when the approved admin can load the editor with locked-down client rules and the server’s Firestore permissions configured.
- [ ] **CMS-02 — Verify the publishing workflow.** The live dashboard and development sandbox now have published-site and private unsaved-change previews. Live acceptance remains open: confirm authorized create, preview, edit, publish, unpublish and delete in staging, and verify that drafts and mutations are unavailable to unapproved users.
- [ ] **CMS-03 — Enter approved content and plan recovery.** Use `/admin` for listings and homepage overrides. Done when approved content is visible on `/`, sample listings are absent, and an owner has tested backup recovery. Signups, payments, and the mascot remain separate features.
- [ ] **CMS-05 — Verify dynamic topics in staging.** Publish a topic, tag a listing, then rename and unpublish the topic. Done when the label updates without retagging, unpublishing hides the filter without deleting the listing, and the sample switch is absent with CMS enabled. See the [editor guide](content-editor.md#manage-topics).
- [ ] **CMS-04 — Verify media uploads in staging.** Set up the private Firebase Storage bucket and check image preview, attachment downloads, replacement, size/type validation, and access after unpublishing. See the [editor guide](content-editor.md#add-images-and-downloadable-files).
