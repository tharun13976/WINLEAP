# -assisted design and development

## A repeatable workflow

1. Pick one task in [TODO.md](TODO.md). Write the desired behavior and a clear pass/fail check.
2. Ask the assistant to read this handbook, the task, and the smallest relevant part of the app. If changing Next.js conventions, check the installed docs in `node_modules/next/dist/docs/`.
3. Describe the design in concrete terms: target screen widths, the existing look to preserve, what animates, and what should happen on keyboard focus or with reduced motion.
4. Preview the change yourself. Ask the assistant to report what it actually ran and what still needs a browser or your Firebase project.
5. For every code change, update at least one relevant guide in `doc/` with what changed and how to verify it. This is required by [`AGENTS.md`](../AGENTS.md). Ask the assistant to name the updated guide in its completion summary.
6. Check off the task in [TODO.md](TODO.md) only after verifying the result.

## Copy-ready prompt

> Read `doc/README.md`, `doc/website.md`, and task `SITE-01` in `doc/TODO.md`. Fix only the responsive issue I describe. Keep the existing visual identity, live filters, keyboard controls, reduced-motion behavior, and sample labels. Touch only the relevant component or styles. Run the production build, list the files you changed, and give me a short phone/desktop preview checklist. Do not deploy or change Firebase.

## Copy-ready prompt for a future admin change

> Read `doc/firebase-admin.md`, `doc/content-editor.md` and task `CMS-02` in `doc/TODO.md`. Review the existing event draft/publish flow and suggest a focused improvement. Keep authentication and authorization on the server; use the existing verified-session guard for every privileged operation. State the effect on existing records and how to test it. Do not provision services, add secrets, or edit production data.

Never paste service-account keys, ID tokens, session cookies, real user lists, or `.env.local` contents into an  chat. Use fictional examples and `.env.example` for configuration names. Do not ask  to disable authorization just to make a preview work. No  vendor account or runtime integration is needed to follow this workflow.
