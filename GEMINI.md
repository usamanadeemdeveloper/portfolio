# Project Overview: Portfolio

This project is a personal portfolio website built with **Next.js 15**, **Sanity CMS**, and **Tailwind CSS 4**. It features a responsive, single-page design with snap-scrolling sections, custom animations via **Framer Motion**, and PWA capabilities provided by a custom service worker.

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **CMS**: Sanity.io (mounted at `/studio`)
- **Styling**: Tailwind CSS 4, Styled Components (limited usage)
- **Animations**: Framer Motion
- **Icons**: Heroicons, Sanity Icons
- **Type Safety**: TypeScript with Sanity Typegen
- **Service Worker**: Custom implementation for offline support and PWA features

## Architecture

- **`app/`**: Contains the application routes and components.
  - **`(user)/page.tsx`**: The main entry point that fetches data from Sanity and renders the portfolio sections.
  - **`components/`**: Modular React components for each section of the site (Hero, About, Experience, Skills, Projects, Contact).
  - **`(admin)/studio/`**: Sanity Studio configuration for content management.
- **`sanity/`**: Sanity CMS configuration, schemas, and data fetching logic.
  - **`schemaTypes/`**: Defines the data models for `pageInfo`, `skills`, `experience`, `socials`, and `projects`.
  - **`lib/`**: Centralized GROQ query functions.
- **`swc/`**: Source code for the service worker (`sw.ts`).
- **`public/`**: Static assets, manifest, and the compiled service worker.

## Building and Running

### Development
```bash
pnpm dev
```
Runs the development server with Turbopack enabled.

### Production Build
```bash
pnpm build
```
This command first compiles the service worker (`build:sw`) using `tsconfig.sw.json` and then executes the standard `next build`.

### Sanity Type Generation
```bash
pnpm typegen
```
Extracts the Sanity schema and generates TypeScript types based on the schema and queries.

### Linting
```bash
pnpm lint
```
Runs ESLint with Next.js and TypeScript configurations.

## Development Conventions

- **Component Organization**: UI sections are kept in `app/components/` and should be reusable where possible.
- **Data Fetching**: Prefer server-side fetching in `app/(user)/page.tsx` using the centralized queries in `sanity/lib/`.
- **Styling**: Utilize Tailwind CSS 4 utility classes. Custom scrollbar styles are managed via `tailwind-scrollbar`.
- **Type Safety**: Always run `pnpm typegen` after modifying Sanity schemas to ensure types remain synchronized.
- **Service Worker**: Any changes to service worker logic should be made in `swc/sw.ts`.
