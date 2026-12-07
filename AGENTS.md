# Repository Guidelines

## Project Structure & Module Organization
This repository is a Next.js 15 App Router portfolio site with a Sanity-backed content layer. User-facing routes live in `app/(user)`, while the Sanity Studio is mounted under `app/(admin)/studio`. Shared UI components are in `app/components`, global styles are in `app/globals.css`, and static assets such as icons, the service worker, and profile images live in `public/`. Sanity configuration, queries, and schema types are grouped under `sanity/`.

## Build, Test, and Development Commands
Use `pnpm` because the repo is locked with `pnpm-lock.yaml`.

- `pnpm dev`: starts the local Next.js dev server with Turbopack.
- `pnpm build`: compiles the service worker via `tsc` and creates a production build.
- `pnpm start`: serves the production build locally.
- `pnpm lint`: runs ESLint across the project.
- `pnpm typegen`: regenerates Sanity schema types after schema changes.

## Coding Style & Naming Conventions
TypeScript runs in `strict` mode; keep new code fully typed. Follow the existing style: React components use PascalCase file names such as `ProjectCard.tsx`, helper modules use camelCase such as `fetchSanityData.ts`, and imports may use the `@/` alias for project-root paths. Use 2-space indentation in CSS and keep JSX/TSX formatting consistent with the surrounding file. Linting is defined in `eslint.config.mjs` with `next/core-web-vitals` and `next/typescript`.

## Testing Guidelines
There is no formal test suite in the repository yet. Until one is added, treat `pnpm lint` and `pnpm build` as the minimum pre-PR checks. When adding tests, place them near the feature or in a top-level `tests/` directory, and use `*.test.ts` or `*.test.tsx` naming.

## Commit & Pull Request Guidelines
Recent commits use short, imperative subjects such as `Upgrade next version` and `Add more guards before caching`. Keep subjects concise, present tense, and focused on one change. Pull requests should include a brief summary, note any Sanity schema or content model changes, link related issues, and attach screenshots or recordings for UI updates.

## Content & Configuration Notes
If you change Sanity schemas in `sanity/schemaTypes`, run `pnpm typegen` and commit the updated generated types. Keep secrets out of the repo and route environment-specific values through the existing Sanity environment config.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
