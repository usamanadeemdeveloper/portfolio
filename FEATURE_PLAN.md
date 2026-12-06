# Portfolio Feature Roadmap & Execution Plan

> **Execution Rules (Mandatory for Anyone Working on This Repo)**
> 1. **Incremental Delivery:** Implement strictly **one step/module at a time**. Do not start the next step until the current step is complete.
> 2. **Verify Before Marking Done:** Only mark an item `[x]` after the code is written and passes `pnpm lint` and `pnpm build` (plus `pnpm typegen` if Sanity schemas changed).
> 3. **Stop, Review & Push Gate:** As soon as a step is fully done and marked `[x]` in this file, **STOP immediately**. Ask the user to review the changes and push to Git. Do **not** proceed to the next step until the user explicitly confirms.
> 4. **Stack & Design Constraints:** Stay on Next.js `15.5.15` (App Router) and Sanity v4. Keep TypeScript `strict` compliant and use `pnpm` for all package commands.
> 5. **Separation of Concerns:** Keep Route Handlers thin, extract data/business logic into `app/lib/`, and split multi-part UI into focused subcomponents under `app/components/<Feature>/` with an `index.ts` barrel export.

---

## Step 1: Editorial Light Case Study PDF Export
**Goal:** Generate an A4 print-ready hardcopy PDF directly from Sanity data (`images[]` in Studio order, handling 0/1/2/3+ images gracefully) with QR codes to live builds.

- [x] Create PDF data types (`app/lib/pdf/types.ts`), styles (`app/lib/pdf/styles.ts`), and Sanity data loader (`app/lib/pdf/getCaseStudyData.ts`)
- [x] Create Markdown-to-PDF block parser (`app/lib/pdf/markdownToBlocks.ts`)
- [x] Build modular Editorial Light A4 PDF components (`app/lib/pdf/components/CoverPage.tsx`, `ProjectCaseStudyPage.tsx`, `ContactPage.tsx`, `PdfFooter.tsx`, and orchestrator `CaseStudyDocument.tsx`)
- [x] Create thin cached PDF Route Handler (`app/api/case-study/route.ts`) supporting full portfolio and `?slug=` single-project exports
- [x] Install dependencies: `pnpm add @react-pdf/renderer qrcode && pnpm add -D @types/qrcode`
- [x] Add **Case Study PDF** download button to `app/components/Header.tsx`
- [x] Add **Download Case Study PDF** button to `app/components/ProjectDetail/LinksCard.tsx`
- [x] Verify `pnpm lint` and `pnpm build`, then test `/api/case-study` and `/api/case-study?slug=<slug>`

---

## Step 2: Sanity-Grounded Floating AI Assistant Drawer (`⌘K`)
**Goal:** Add a floating agent button (bottom-right) that opens a slide-over AI drawer (also toggled by `⌘K` / `Ctrl+K`), answered strictly from live Sanity data.

- [x] Install AI SDK: `pnpm add @google/genai` and add `GEMINI_API_KEY` to `.env.local`
- [x] Create Sanity context serializer (`app/lib/ai/portfolioContext.ts`) and rate limiter (`app/lib/ai/rateLimit.ts`)
- [x] Create streaming chat Route Handler (`app/api/chat/route.ts`) with `gemini-3.5-flash-lite`, `ThinkingLevel.MINIMAL`, strict Sanity-only grounding prompt, and IP rate limiting
- [x] Build modular `app/components/AiAssistant/` (`AiAssistantDrawer.tsx`, `ChatTab.tsx`, `QuickActionsTab.tsx`, `chatMarkdown.tsx`, `types.ts`, `index.ts`) with custom robot avatar (`public/ai-avatar.jpeg`)
- [x] Mount `AiAssistantDrawer` in `app/(user)/layout.tsx`
- [x] Verify `pnpm lint` and `pnpm build`, then test AI responses against Sanity data

---

## Step 3: Project Stack Filtering & Outcome Metrics
**Goal:** Help recruiters and clients scan projects by technology and see measurable business/technical results.

- [x] Add optional `impactMetrics` field (array of strings) to `sanity/schemaTypes/projects.ts`
- [x] Update `sanity/lib/getProjects.ts` and `sanity/lib/getProjectBySlug.ts` to include `impactMetrics`
- [x] Run `pnpm typegen` to regenerate `sanity.types.ts`
- [x] Add client-side technology filter pills (`app/components/ProjectFilterBar.tsx`) to `app/components/Projects.tsx`
- [x] Render `impactMetrics` cleanly in `app/components/ProjectCard.tsx` and `app/components/ProjectDetail/SpecsCard.tsx`
- [x] Verify `pnpm lint` and `pnpm build`

---

## Step 4: Sanity Testimonials / Social Proof Section (with Frontend Review + Resend Approval + AI Drafting)
**Goal:** Add client/colleague social proof backed by Sanity Studio above the Contact section, with a frontend **"Leave a Review"** modal, **Ask Usama AI** interactive testimonial drafting that pre-fills the form, and **Resend** 1-click email approval.

- [x] Update `sanity/schemaTypes/testimonial.ts` (`name`, `role`, `company`, `email`, `quote`, `avatar`, `projects`, `approved`, `featuredOrder`) and `sanity/lib/writeClient.ts`
- [x] Register `testimonial` in `sanity/schemaTypes/index.ts`
- [x] Create `sanity/lib/getTestimonials.ts` (filtered by `approved == true`) and include it in `sanity/lib/fetchSanityData.ts`
- [x] Install Resend SDK: `pnpm add resend` and add `RESEND_API_KEY`, `ADMIN_EMAIL`, `SANITY_API_WRITE_TOKEN` (and optional `TESTIMONIAL_MODERATE_SECRET`) to `.env.local`
- [x] Run `pnpm typegen` to regenerate `sanity.types.ts`
- [x] Create Resend email, HMAC 1-click moderation, and submission helpers (`app/lib/testimonials/moderationToken.ts`, `emailTemplate.ts`, `submitTestimonial.ts`, `moderateTestimonial.ts`, `origin.ts`, `reviewBridge.ts`) and thin Route Handlers (`app/api/testimonials/route.ts`, `app/api/testimonials/moderate/route.ts`)
- [x] Build modular `app/components/Testimonials/` (`TestimonialCard.tsx`, `TestimonialDetailModal.tsx`, `ReviewModal.tsx`, `ProjectSelect.tsx`, `AvatarUploadField.tsx`, `AvatarCropModal.tsx`, `Testimonials.tsx`, `index.ts`) and add it to `app/(user)/page.tsx` above `ContactMe`
- [x] Upgrade `app/api/chat/route.ts` and `app/components/AiAssistant/` to guide users, ask details, draft testimonials, and pre-fill `ReviewModal`
- [x] Verify `pnpm lint` and `pnpm build`

---

## Step 5: Live "Book a Call" & Resend Contact Form
**Goal:** Remove friction when a visitor decides to reach out with a Resend-backed contact form (replacing `mailto:`) and an optional 1-click booking link.

- [x] Add optional `bookingUrl` (Cal.com / Calendly URL) field to `sanity/schemaTypes/pageInfo.ts` and feed it into `app/lib/ai/portfolioContext.ts`
- [x] Run `pnpm typegen` to regenerate `sanity.types.ts`
- [x] Replace `mailto:` with Resend-backed `POST /api/contact` (`app/lib/contact/emailTemplate.ts`, `submitContact.ts`, `app/api/contact/route.ts`) in `app/components/ContactMe.tsx`
- [x] Render a clean **"Book a Call"** CTA in `app/components/ContactMe.tsx` and `app/components/Hero.tsx` when `bookingUrl` is set
- [x] Verify `pnpm lint` and `pnpm build`

---

## Step 6: Interactive Tech Stack Matrix
**Goal:** Show real depth by connecting `Skills`, `WorkExperience`, and `Projects`—clicking a skill highlights or filters where you actually used it.

- [ ] Create a lightweight shared filter state/context (or URL hash/query sync) connecting `Skills`, `WorkExperience`, and `Projects`
- [ ] Make skill tiles in `app/components/Skills.tsx` clickable to select/clear an active technology filter
- [ ] Highlight or filter matching roles in `app/components/WorkExperience.tsx` and matching cards in `app/components/Projects.tsx` (with a clear active-filter badge + reset button)
- [ ] Verify `pnpm lint` and `pnpm build`

---

## Step 7: Privacy-First Visitor & Event Analytics (PostHog — Free Tier, Zero Auth)
**Goal:** Track unique visitors, referrers, locations, session replays, and high-signal conversion events (PDF downloads, AI questions, live site clicks) completely free without sign-ins.

- [ ] Install PostHog SDK: `pnpm add posthog-js` and add `NEXT_PUBLIC_POSTHOG_KEY` + `NEXT_PUBLIC_POSTHOG_HOST` to `.env.local`
- [ ] Create a client `PostHogProvider` (`app/components/PostHogProvider.tsx`) and mount it in `app/layout.tsx`
- [ ] Create a typed analytics helper (`app/lib/analytics.ts`) for custom events (`case_study_pdf_downloaded`, `ai_drawer_opened`, `ai_question_asked`, `project_live_clicked`)
- [ ] Wire `analytics.ts` events into `Header.tsx`, `LinksCard.tsx`, and `AiAssistant/`
- [ ] Verify `pnpm lint` and `pnpm build` (and confirm events appear in the PostHog dashboard)

---

## Step 8: Studio-Only AI Knowledge Base & Full Agentic Portfolio Upgrade
**Goal:** Give visitors a true tool-using portfolio agent that accompanies them across the entire site, answers personal/technical nuances from a private Sanity Studio-only knowledge base, and acts on their behalf—with **100% full-recall accuracy** and lean RPM/TPM usage.

- [ ] Create Studio-only `agentProfile` schema (`sanity/schemaTypes/agentProfile.ts`) with engineering preferences (frontend/backend/AI), hobbies/food/interests, work style, and custom Q&As (never rendered on public UI; fed only into `app/lib/ai/portfolioContext.ts`)
- [ ] Register `agentProfile` in `sanity/schemaTypes/index.ts`, create `sanity/lib/getAgentProfile.ts`, and run `pnpm typegen`
- [ ] Optimize `app/lib/ai/portfolioContext.ts` for **100% recall + Gemini Implicit Caching**: keep static system rules + full structured portfolio data (`skills`, `experiences`, `projects` + `impactMetrics`, `testimonials`, `agentProfile`) in a fixed prefix order at the top, and add **Starter-Prompt Response Caching** (0 RPM/0 tokens for repeated starter clicks)
- [ ] Upgrade `app/api/chat/route.ts` with smart clarification rules (e.g., asking whether "what Usama likes most" means frontend, backend, AI, food, or hobbies) and **single-turn** Gemini function-calling UI tools (`filter_projects_by_tech`, `scroll_to_section`, `open_review_form`, `prefill_contact_form`, `download_case_study_pdf`) that execute on the client without a second Gemini round-trip
- [ ] Add **Job Description / RFP Fit Analyzer** & **Interactive Project Scoping Concierge** (cross-referencing Sanity skills, experience, and `impactMetrics`, then pre-filling the Resend Contact Form)
- [ ] Render **Contextual Follow-Up Action Chips** below AI responses in `app/components/AiAssistant/ChatTab.tsx` and wire client-side UI action bridges
- [ ] Add **Automatic Free Groq Fallback (`GROQ_API_KEY`)** in `app/lib/ai/groqFallback.ts`: if Gemini returns `429` (rate limit) or `503`, seamlessly stream the response from Groq's free-tier API using the same full-recall Sanity context
- [ ] Verify `pnpm lint` and `pnpm build`
