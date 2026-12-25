# Backend integration guide

The frontend is built so the backend can be attached **behind the service layer**
without rewriting UI components. This document lists exactly what to replace.

## What is simulated today

| Area | Today | Later |
| --- | --- | --- |
| Public reads (projects, weddings, services, packages, testimonials, settings) | Services return typed mock data from `src/data/mock` | Services call the API (or DB in server code) |
| Public enquiry forms | Validated client-side, ~600 ms delay, copied into `localStorage` for the demo inbox, **nothing sent** | POST to API / Server Action; email notification |
| Admin CRUD | `AdminDataProvider` keeps changes in memory until refresh | Mutations call the API, then revalidate/refetch |
| Image upload | `URL.createObjectURL` preview only | Upload to object storage, return `MediaAsset` |
| Gallery reorder | Local array order | PATCH ordered IDs |
| Admin auth | One account from environment variables, signed cookie, `proxy.ts` and `requireAdmin()` | Accounts in the database if more people need access |

Search the code for `BACKEND:` comments: each marks a replacement point.

## Service contracts

Each feature exposes one service object. The UI depends only on these signatures:

```ts
portfolioService.getCategories(): Promise<Category[]>
portfolioService.getCategoryBySlug(slug): Promise<Category | null>
portfolioService.getAll(filter?): Promise<PortfolioProject[]>
portfolioService.getFeatured(): Promise<PortfolioProject[]>
portfolioService.getById(id) / getBySlug(slug): Promise<PortfolioProject | null>
portfolioService.create(input) / update(id, input) / remove(id) / reorderGallery(id, imageIds)

weddingService.getAll() / getFeatured() / getBySlug(slug) / getById(id)
weddingService.create / update / remove / reorderGallery

serviceService.getAll() / create / update / remove          // photography services
packageService.getAll() / getAddOns() / create / update / remove
testimonialService.getAll(scope?) / create / update / remove
enquiryService.getAll() / create(input) / updateStatus(id, status) / remove(id)
settingsService.get() / update(input)
mediaService.upload(file): Promise<MediaAsset>
```

Reads should stay `async`. Mutations return the persisted entity (with server ID
and timestamps); the admin context already replaces its optimistic copy with it.

## Suggested endpoint map

| Service call | HTTP |
| --- | --- |
| `portfolioService.getAll({ category })` | `GET /api/projects?category=` |
| `portfolioService.getBySlug(slug)` | `GET /api/projects/:slug` |
| `portfolioService.create(input)` | `POST /api/projects` |
| `portfolioService.update(id, input)` | `PATCH /api/projects/:id` |
| `portfolioService.reorderGallery(id, ids)` | `PUT /api/projects/:id/gallery` |
| `weddingService.getBySlug(slug)` | `GET /api/weddings/:slug` |
| `enquiryService.create(input)` | `POST /api/enquiries` |
| `enquiryService.updateStatus(id, s)` | `PATCH /api/enquiries/:id` |
| `mediaService.upload(file)` | `POST /api/media` (multipart or signed URL) |
| `settingsService.update(input)` | `PUT /api/settings` |

## Recommended steps

1. **Add an API client** in `src/lib/api-client.ts` (base URL from
   `NEXT_PUBLIC_API_URL`, typed `fetch` wrapper, error normalisation).
2. **Switch the services one at a time.** `src/config/data-source.ts` exposes
   `DATA_SOURCE` (`"mock"` today). Branch inside each service and keep the mock path
   for local development and tests.
3. **Cache public reads.** With Cache Components enabled, add `"use cache"` +
   `cacheLife("hours")` + `cacheTag("projects")` to read functions used by public
   pages, and call `revalidateTag`/`updateTag` from the mutations.
4. **Validate on the server with the same schemas.** Zod schemas live in
   `src/features/*/schema.ts` and are framework-agnostic. Reuse them in route
   handlers or Server Actions.
5. **Admin data.** Replace the layout-level preload with per-page reads, and turn the
   context's `create/update/remove` into calls to the service mutations (they already
   await the service). Optionally add TanStack Query or SWR if cache invalidation
   gets complex. Nothing in the components needs to change.
6. **Auth.** The login exists (`src/features/auth`, see ARCHITECTURE.md). Call
   `requireAdmin()` in every mutation endpoint. Remove the demo banner via
   `siteConfig.demoMode`.
7. **Turn off demo messaging.** Set `siteConfig.demoMode = false` so forms show
   production success copy, and remove the footer preview note.

## Data models

See `src/types/*.ts`. They are intentionally close to a relational schema:

- `Category 1─* PortfolioProject 1─* MediaAsset (ordered)`
- `Wedding 1─* MediaAsset (ordered)`, `Wedding` has `coverImage`, optional `film`
- `Enquiry` has a discriminated `kind: "general" | "wedding"` with per-kind fields
- `FilmAsset.videoUrl?` is the full film for the player; `FilmAsset.previewUrl?` a short, light, muted loop for inline previews (the home showreel)
- `Testimonial.scope: "agency" | "wedding"`
- `Testimonial.projectId?` links a quote to its portfolio project (the home page shows that project's cover beside it); `Testimonial.featured?` marks the up-to-three quotes for the pinned reading on the home page
- `SiteSettings` is a singleton

IDs are strings (`proj_…`, `wed_…`) to match UUID/CUID backends.
