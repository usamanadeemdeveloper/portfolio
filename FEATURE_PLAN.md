# Portfolio Feature Roadmap & Execution Plan

> **Execution Rules (Mandatory for Anyone Working on This Repo)**
> 1. **Incremental Delivery:** Implement strictly **one step/module at a time**. Do not start the next step until the current step is complete.
> 2. **Verify Before Marking Done:** Only mark an item `[x]` after the code is written and passes `pnpm lint` and `pnpm build` (plus `pnpm typegen` if Sanity schemas changed).
> 3. **Stop, Review & Push Gate:** As soon as a step is fully done and marked `[x]` in this file, **STOP immediately**. Ask the user to review the changes and push to Git. Do **not** proceed to the next step until the user explicitly confirms.
> 4. **Stack & Design Constraints:** Stay on Next.js `15.5.15` (App Router) and Sanity v4. Keep TypeScript `strict` compliant and use `pnpm` for all package commands.

---

## Step 1: Editorial Light Case Study PDF Export
**Goal:** Generate an A4 print-ready hardcopy PDF directly from Sanity data (`images[]` in Studio order, handling 0/1/2/3+ images gracefully) with QR codes to live builds.

- [x] Create PDF data types (`app/lib/pdf/types.ts`)
- [x] Create Markdown-to-PDF block parser (`app/lib/pdf/markdownToBlocks.ts`)
- [x] Build Editorial Light A4 PDF layout (`app/lib/pdf/CaseStudyDocument.tsx`)
  - Cover & Bio page (navy header band, bio, recent experience, core skills)
  - Project Case Study pages (1 A4 page per project, adaptive 0/1/2/3+ image grid, summary, tech chips, QR code)
  - Contact & Portfolio QR closing page
- [x] Create cached PDF Route Handler (`app/api/case-study/route.ts`) supporting full portfolio and `?slug=` single-project exports
- [x] Install dependencies: `pnpm add @react-pdf/renderer qrcode && pnpm add -D @types/qrcode`
- [x] Add **Case Study PDF** download button to `app/components/Header.tsx`
- [x] Add **Download Case Study PDF** button to `app/components/ProjectDetail/LinksCard.tsx`
- [x] Verify `pnpm lint` and `pnpm build`, then test `/api/case-study` and `/api/case-study?slug=<slug>`

---

## Step 2: Sanity-Grounded Floating AI Assistant Drawer (`⌘K`)
**Goal:** Add a floating agent button (bottom-right) that opens a slide-over AI drawer (also toggled by `⌘K` / `Ctrl+K`), answered strictly from live Sanity data.

- [ ] Install AI SDK: `pnpm add @google/genai` and add `GEMINI_API_KEY` to `.env.local`
- [ ] Create Sanity context serializer (`app/lib/ai/portfolioContext.ts`) using `fetchSanityData()` (`pageInfo`, `experiences`, `projects`, `skills`, `socials`)
- [ ] Create streaming chat Route Handler (`app/api/chat/route.ts`) with Gemini 2.5 Flash, strict Sanity-only grounding prompt, and basic rate limiting
- [ ] Build `app/components/AiAssistantDrawer.tsx` (floating agent button + slide-over drawer with `⌘K` / `Ctrl+K` toggle, **Ask AI** chat with 1-tap starter prompts, and **Quick Actions** for project jump & PDF download)
- [ ] Mount `AiAssistantDrawer` in `app/(user)/layout.tsx`
- [ ] Verify `pnpm lint` and `pnpm build`, then test AI responses against Sanity data

---

## Step 3: Project Stack Filtering & Outcome Metrics
**Goal:** Help recruiters and clients scan projects by technology and see measurable business/technical results.

- [ ] Add optional `impactMetrics` field (array of strings) to `sanity/schemaTypes/projects.ts`
- [ ] Update `sanity/lib/getProjects.ts` and `sanity/lib/getProjectBySlug.ts` to include `impactMetrics`
- [ ] Run `pnpm typegen` to regenerate `sanity.types.ts`
- [ ] Add client-side technology filter pills to `app/components/Projects.tsx`
- [ ] Render `impactMetrics` cleanly in `app/components/ProjectCard.tsx` and `app/components/ProjectDetail/SpecsCard.tsx`
- [ ] Verify `pnpm lint` and `pnpm build`

---

## Step 4: Sanity Testimonials / Social Proof Section
**Goal:** Add client/colleague social proof backed by Sanity Studio above the Contact section.

- [ ] Create `sanity/schemaTypes/testimonial.ts` (name, role, company, quote, avatar, project reference)
- [ ] Register `testimonial` in `sanity/schemaTypes/index.ts`
- [ ] Create `sanity/lib/getTestimonials.ts` and include it in `sanity/lib/fetchSanityData.ts`
- [ ] Run `pnpm typegen` to regenerate `sanity.types.ts`
- [ ] Build `app/components/Testimonials.tsx` and add it to `app/(user)/page.tsx` above `ContactMe`
- [ ] Verify `pnpm lint` and `pnpm build`

---

## Step 5: Live "Book a Call" & Instant Email Copy
**Goal:** Remove friction when a visitor decides to reach out with 1-click email copy + toast feedback and an optional booking link.

- [ ] Add optional `bookingUrl` (Cal.com / Calendly URL) field to `sanity/schemaTypes/pageInfo.ts`
- [ ] Run `pnpm typegen` to regenerate `sanity.types.ts`
- [ ] Add 1-click email copy button with subtle toast feedback in `app/components/ContactMe.tsx` and `app/components/Hero.tsx` (or `Header.tsx`)
- [ ] Render a clean **"Book a Call"** CTA in `app/components/ContactMe.tsx` (and `Hero.tsx` if `bookingUrl` is set)
- [ ] Verify `pnpm lint` and `pnpm build`

---

## Step 6: Interactive Tech Stack Matrix
**Goal:** Show real depth by connecting `Skills`, `WorkExperience`, and `Projects`—clicking a skill highlights or filters where you actually used it.

- [ ] Create a lightweight shared filter state/context (or URL hash/query sync) connecting `Skills`, `WorkExperience`, and `Projects`
- [ ] Make skill tiles in `app/components/Skills.tsx` clickable to select/clear an active technology filter
- [ ] Highlight or filter matching roles in `app/components/WorkExperience.tsx` and matching cards in `app/components/Projects.tsx` (with a clear active-filter badge + reset button)
- [ ] Verify `pnpm lint` and `pnpm build`
