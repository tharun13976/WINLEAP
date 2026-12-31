# Run and edit the website

## Run it in the IDE workspace

```sh
cd /home/workspace/WINLEAP
if [ -x .node/bin/node ]; then export PATH="$PWD/.node/bin:$PATH"; fi
node -v
npm -v
npm ci
npm run dev
```

Run from your own clone's root if it lives somewhere else. If an older checkout reports package integrity errors or cannot load `@google-cloud/firestore` after installation, run `npm ci` from the updated lockfile before retrying the build. Use the version in `.node-version`. `$PWD` must be the project directory for `.node/bin` to work. Open the URL printed by Next.js (normally `http://localhost:3000`). If the port changes, match `APP_ORIGIN` to the actual browser origin for admin. Run `npm run build` before handing off changes, then `npm start` to preview the production build. The admin route needs a Next.js Node server; static export does not support it.

### IDE preview hot reload

`next.config.js` allows the exact ZCode preview hostname for Next.js development assets and hot reload. If your preview hostname changes, replace the entry with the new hostname (no scheme, port, or wildcard) and restart `npm run dev`. Open the preview and confirm that `/_next/hmr` connects in the browser’s Network tab. This does not change production access or the admin `APP_ORIGIN` setting.

## Find the right file

| What to change | File |
| --- | --- |
| Page sections, community copy, footer | `app/page.js` |
| Global colours, spacing, responsive layout | `app/globals.css` |
| Navigation, reveal animation, meet-format controls | `app/components/SiteHeader.js`, `ScrollReveal.js`, `MeetFormats.js` |
| Search controls, cards, filters | `app/components/CommunityExplorer.js`, `app/data/filterEntries.mjs` |
| Industries, formats, group intros, roadmap | `app/data/community.js` |
| Fictional preview cards, guests, social labels | `app/data/preview.js` |
| Preview meeting illustration | `public/preview/meeting-sketch.svg` |
| Admin UI, session endpoint, policy | `app/admin/`, `app/api/admin/session/`, `app/lib/` |

## Public design system

The public homepage adapts [AIA New York](https://www.aiany.org/) with a white, charcoal and grey editorial palette, vivid `#fa4132` accents, darker `#b8271d` for readable links and filled buttons, and a Helvetica Neue / Helvetica / Arial font stack with bundled Manrope as a fallback. The reference’s Architype and Fakt Con Pro font files are not bundled. The desktop header puts quick links above grouped Community, Meets and Explore menus; Search goes directly to the existing explorer input. On narrow screens, the same destinations are grouped under Menu. The hero uses a square-edged split layout and keeps WINLEAP’s original illustration and copy. The illustration has no visible caption or figure number; on `/`, verify that the artwork still appears without a caption bar.

`app/globals.css` scopes the theme to `.community-site`, including the sandbox’s visitor preview. The standalone admin page retains its existing Manrope and navy/teal defaults. The illustration still responds to fine pointers, and decorative motion respects reduced-motion preferences. CMS copy, published content and sample-data settings are unchanged.

To verify, check `/` at about 360, 768 and 1440 pixels, with and without sample data. Open each desktop disclosure and the mobile menu with the keyboard, press Escape to close it, and check that Search focuses the explorer input without hiding it under the sticky header. Test links to meets and newsletters when empty, and confirm the Wall of honour link appears only when names are shown. Check the skip link, topic filters, visible focus, reduced motion and 200% zoom. In development, open `/admin/demo` with test view enabled to check the visitor preview.

## Featured meet and listings

The homepage starts with a compact hero, then the featured meet when one is available, community, meet formats, listings, roadmap, and the wall of honour when names are available. The featured meet is the first entry in the upcoming list, not the closest calendar date: CMS dates are display text. Opt-in sample data can show a clearly labelled sample meet. The closing panel links to upcoming meets and any published social destinations.

Search and topic selection use `q` and `topic` in the URL; copying the address or refreshing preserves those filters and does not change the sample setting. Listings initially show six entries per section. **Show more** reveals the next six, while search always covers the full list. Empty categories share one notice, and old links such as `#events` and `#newsletter` still lead to their results or the notice. On phones, swipe the topic row or use Tab to reach topics off-screen.

To verify, open the normal homepage and the sample preview. Check that an empty homepage has no featured meet or wall of honour, that expanding one list does not expand the others, and that a search finds entries beyond the first six. Copy a filtered URL into a new tab and try a no-match search followed by **Reset filters**. Check the navigation and sandbox at 360, 768, and 1440 px.

## Publish content from the admin UI

Use the [content editor guide](content-editor.md) to enable Firestore and manage drafts and published entries from `/admin`. When enabled, Firestore replaces the file-based listings; the built-in homepage copy is still used for slots without a published override.

## Turn sample data on or off

The homepage and sandbox start without samples. For local design testing, set `WINLEAP_SAMPLE_PREVIEW=true` and `WINLEAP_CMS_ENABLED=false`, then restart the app. Choose **Show sample data** in the testing bar, or **Hide sample data** to return to the clean view. This changes the current preview URL (`?samples=1`), not shared content. Set `WINLEAP_TEST_VIEW=true` and run `npm run dev` for the admin sandbox. The sandbox has its own sample switch and browser-local publishing preview; it does not change `/`. With CMS enabled, the public homepage’s sample control and fictional listings stay off. The sandbox route is unavailable in production builds.

## Edit the file-based preview

1. Create approved entries, then point the event, recap, or newsletter group in `app/data/community.js` at them instead of the corresponding preview array.
2. Give each entry a stable unique `id`, `title`, `format`, `description` and an `industries` array using IDs from the `industries` list. Reuse an existing `theme` and `motif`. Use `sample: true` only for examples. Optional fields: `date`, `url`, `linkText`, and `image` with `src` and `alt`.
3. Put approved photos in `public/meetings/` and reference `/meetings/file-name.jpg`. Confirm permission before publishing names or identifiable photos. Use descriptive alt text. Keep the illustration labelled as a sample, not a photograph.
4. Replace sample invitees with approved `{ name, role }` records and social listings with verified `{ label, url }` records. Update section introductions if registration, newsletters, or archives actually become available. Do not link to placeholder services.
5. Preview every changed card, filter by its industry, and read the site on a narrow screen. Test keyboard focus and reduced motion. Restart production previews after rebuilding if they still serve an older build.

Mailing list delivery, RSVP, image uploads, and payments are not part of the content editor. Keep configuration and sample data separate from real credentials and personal data.

## Community message

The built-in public and admin interface, metadata, and sample listings use general community and topic wording. To verify, check the homepage, topic filters, and the topic picker in Manage content, then opt in to sample data and check the listings and honour wall. Published Firestore overrides, topic names, and listings are not rewritten by a UI copy change; review and update them in Manage content if they still use the old wording.

The hero, community introduction, LEAP points (benefit slots 01–04), footer tagline and page metadata describe WIN / LEAP. Defaults are in `app/data/homeCopy.mjs`, `app/page.js` and `app/layout.js`. With the CMS enabled, published overrides in `/admin` take precedence (metadata is code-only). To verify, reload `/` and check the hero, the three introduction paragraphs and all four LEAP points.

The live topic strip, explorer filters, and admin topic picker use topics published through [Manage content](content-editor.md#manage-topics). The stored `industries` field still holds topic IDs. Original labels only appear with old entries that still use those IDs or when sample data is explicitly shown. To verify the live view, publish a new topic, tag a listing, then use the matching filter and search for its name.
