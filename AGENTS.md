<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Keep project documentation current

- Every code change must include an update to at least one relevant Markdown file in `doc/` as part of the same change. Update an existing guide first; create a new guide and link it from `doc/README.md` only if no existing guide fits.
- Document what changed and how to verify it. When applicable, update setup steps, configuration, API examples, or architecture notes. For small fixes, a brief note in the relevant guide is enough.
- Update `doc/TODO.md` when a task's status changes. In the completion summary, name the documentation file updated.
