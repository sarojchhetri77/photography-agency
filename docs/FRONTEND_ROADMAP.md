# Frontend roadmap

Status key: ✅ done, 🚧 in progress, ⏳ planned

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Repository inspection, skills, documentation, design system | ✅ |
| 2 | Next.js setup, Tailwind tokens, packages, shared components, route groups | ✅ |
| 3 | Agency website (all pages) | ✅ |
| 4 | Wedding website (all pages) | ✅ |
| 5 | Admin dashboard with mock data and local state | ✅ |
| 6 | Animations and advanced interactions | ⏳ |
| 7 | Testing: pages, responsive, accessibility, Lighthouse, fixes | ⏳ |

## Phase 1: Foundation

- Installed project skills (`.claude/skills`): `frontend-design` (anthropics/skills),
  `web-design-guidelines` and `vercel-react-best-practices` (vercel-labs/agent-skills).
  `web-accessibility` and `seo-audit` are not in either repo, so they were not installed.
  Their checks are covered by `web-design-guidelines` and manual audits in Phase 7.
- Docs: this file, ARCHITECTURE, DESIGN_SYSTEM, BACKEND_INTEGRATION.

## Phase 2: Setup

- create-next-app (Next 16.5, Turbopack, Cache Components), shadcn/ui (Radix).
- Theme tokens per site, fonts, three root layouts, global 404.
- Types, mock data, services, shared components (Photo, placeholder, lightbox,
  containers), animation primitives.

## Phase 3: Agency

Home (12 sections), About, Services, Portfolio, Category, Project, Contact.

## Phase 4: Weddings

Home (12 sections), Portfolio, Story, Packages, About, Enquire.

## Phase 5: Admin

Overview, Portfolio, Weddings, Services, Packages, Enquiries, Testimonials, Settings.
CRUD dialogs, validation, image preview, gallery reorder, search, filters,
pagination, status changes. Demo mode is clearly labelled. Enquiries sent from the
public forms appear in the inbox of the same browser.

## Phase 6: Motion

Letterbox hero, split text, image reveals, parallax, horizontal gallery,
scroll-told stories, 3D stack, Lenis, reduced-motion paths.

## Phase 7: QA

Build, lint, type-check; manual run-through of every route and interaction;
mobile, tablet, desktop and large-desktop widths; keyboard-only pass;
Lighthouse (performance, accessibility, best practices, SEO).

## Later (outside the frontend phase)

- Replace mock services with the API (see BACKEND_INTEGRATION.md).
- Real photography and films; real testimonials with permission.
- Admin accounts in a database, if more than one person needs to sign in.
- Generated OG images from real covers.
