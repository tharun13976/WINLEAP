# WINLEAP project handbook

Start here if you are designing, coding with , or taking over the project.

1. [To-do list](TODO.md): choose the first unchecked task and use its acceptance checks.
2. [Local setup, website map, and content editing](website.md): run the project and find the right file.
3. [Firebase admin setup](firebase-admin.md): configure Google sign-in, approve the first admin, and test access.
4. [Content editor](content-editor.md): enable Firestore, publish from `/admin`, verify access, and plan recovery.
5. [Working with an  coding assistant](ai-workflow.md): copy-ready prompts, review steps, and guardrails.

## What works today

The public site has animated sections, expandable meet formats, live search, industry filtering, and 36 clearly labelled sample cards. The `/admin` route adds Google sign-in through Firebase Authentication and checks the signed-in account against a server-side UID allowlist. With Firestore configured and the CMS enabled, approved admins can manage content from `/admin`; sample listings are replaced by published records. There is no upload feature, mailing list, registration, payments, or  service. “-friendly” means the code and handoff are documented for -assisted editing.

The site can run without Firebase configuration; only admin sign-in is unavailable. The standalone root-level guessing game is separate from Next.js.
