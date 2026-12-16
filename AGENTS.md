<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## FitViber project context

FitViber is a personal workout tracker built with Next.js 16 App Router, React, Mantine, Auth.js Google OAuth, MongoDB, Zod, and React Hook Form. Use Node.js 26.15.0 (`.nvmrc`).

### Current feature scope

- Each account owns its settings, workout templates, custom exercises, active sessions, and history.
- Onboarding creates personal starter templates from equipment, experience, and weekly training frequency. Templates are user-owned copies, not shared records.
- Users can create templates with ordered exercises and per-set rep, weight, and rest targets; browse the exercise catalog; and add account-specific exercises.
- Workout sessions snapshot the template when started. Logged set values are saved as they happen; previous completed set values are offered as editable defaults.
- While a workout is active or paused, changing reps or weight syncs defaults across that exercise's unlogged sets only. Never propagate draft values into another logged set; save changes to a logged set explicitly from that set's own form.
- Sessions can be paused and resumed. Rest timers use persisted end timestamps and can be adjusted or skipped.
- Completed sessions are immutable. Keep history details read-only and preserve their exercise and target snapshots even if a template changes.
- When a workout is completed, discard exercises with no completed sets; completed overviews count and show only exercises with at least one logged set.
- Charts and personal record views are out of scope for phase 1.

### Architecture and conventions

- Never read or print project environment files (including `.env`, `.env.local`, and `.env.example`). Use documented variable names without opening those files.
- Keep route pages under `app/(workspace)` for the authenticated workspace. `/onboarding` sits outside that route group so incomplete accounts can finish setup.
- Put MongoDB document types in `lib/models.ts`, validation schemas in `lib/validation.ts`, and shared reads in `lib/queries.ts`.
- Server mutations live in `actions/`. Every data query or mutation must use the authenticated `userId` as part of its MongoDB filter. Never trust a user ID supplied by a form.
- Validate form input with Zod `safeParse` in server actions and return user-visible action state; do not let validation errors throw through a Server Component. Unexpected route errors should use the app/workspace error boundaries.
- Workout documents live in `settings`, `templates`, `sessions`, and `custom_exercises`; Auth.js owns its own adapter collections. `lib/catalog.ts` is the built-in exercise library shared by every account; account-specific custom exercises are stored separately in `custom_exercises`.
- Keep database access server-only. Interactive timers, editors, and search belong in small client components; leave data-loading pages as Server Components where possible.
- Before passing MongoDB data into a Client Component, construct a plain DTO with only the fields it needs. Do not pass documents containing `ObjectId`, BSON values, or methods such as `toJSON`.
- When rendering Mantine links from Server Components, use a serializable `component="a"` prop. Only pass Next.js `Link` as Mantine's `component` prop from inside a Client Component.
- Store session weights in the session's recorded unit and keep completed sessions read-only. Use snapshots rather than looking up current template data to render history.
- Profile age, height, and body weight are optional settings. They do not drive weight suggestions or exercise prescriptions.

### Local setup and checks

- Copy `.env.example` to `.env.local` and provide Google OAuth credentials, `MONGODB_URI`, and `AUTH_SECRET`.
- Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before handing off implementation changes. MongoDB access is required for live data and OAuth flows.
- The pre-commit hook runs Prettier and ESLint on staged JavaScript/TypeScript files, and Prettier on staged JSON, Markdown, and CSS files.
