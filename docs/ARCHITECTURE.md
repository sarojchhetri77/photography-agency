# Architecture

> Living document. Update it in the same commit as any change to routes, folder
> structure, the data layer or project conventions.

This repository holds **three frontend experiences in one Next.js project**:

| Experience | URL prefix | Route group | Theme (`<html data-site>`) |
| --- | --- | --- | --- |
| Photography agency (Saki Creatives) | `/` | `src/app/(main-site)` | `main` (dark, cinematic) |
| Wedding photography (Saki Weddings) | `/weddings` | `src/app/(wedding-site)` | `wedding` (warm ivory) |
| Admin dashboard (mock data) | `/admin` | `src/app/(admin)` | `admin` (light workspace) |

This is a **frontend-only phase**. There is no database, API or
server-side business logic, apart from the admin login. Every write is simulated in browser memory. See
[BACKEND_INTEGRATION.md](./BACKEND_INTEGRATION.md) for how that changes later.

## Stack

- **Next.js 16.5 (App Router, Turbopack)** with `cacheComponents` and
  `partialPrefetching` enabled (create-next-app defaults).
- **React 19.3**, **TypeScript** (strict).
- **Tailwind CSS v4** (CSS-first config in `src/app/globals.css` + `src/styles/`).
- **shadcn/ui** (Radix base, `radix-nova` style) in `src/components/ui`. Restyled
  by theme tokens, not by editing every component.
- **GSAP 3.15 + ScrollTrigger + SplitText** (`@gsap/react` `useGSAP`) for scroll
  and cinematic motion.
- **Motion** (`motion/react`) for component-level transitions: menus, lightbox,
  hover states.
- **Lenis** smooth scrolling on the two public sites only, disabled for
  `prefers-reduced-motion`, never on the admin.
- **React Hook Form + Zod 4** for every form, with schemas shared by public forms
  and admin dialogs.
- **dnd-kit** for gallery reordering (pointer, touch and keyboard).
- **Lucide React** icons, **Sonner** toasts.

Not used, deliberately:

- **Three.js / React Three Fiber.** No section needs real-time 3D. The
  "3D composition" moments are CSS 3D transforms driven by GSAP, which cost
  nothing on mobile and degrade cleanly. Revisit only for a genuinely 3D feature.
- **Global state libraries.** Admin state is one React context
  (`AdminDataProvider`). Public pages are server-rendered from services.

## Why three root layouts

Each route group owns its own root layout (`<html>`/`<body>`). This lets each site:

- set its theme on `<html data-site="…">`, so Radix portals (dialogs, selects,
  sheets), which render into `<body>`, inherit the correct palette and fonts;
- preload only its own fonts;
- set its own `color-scheme`, `theme-color` and metadata defaults.

The wedding root layout lives at `src/app/(wedding-site)/layout.tsx`; its pages sit
under `(wedding-site)/weddings/`, so every wedding URL starts with `/weddings`.
The wedding header sits on the pages' 12-column grid: the name over the margin
columns, the links (`weddingNav` in `config/navigation.ts`) where headlines start, then
the booking status (from settings, passed in by the wedding layout) and the one action,
`weddingCta` ("Check your date"). It is transparent only on pages that open with a
full-bleed photo (`/weddings/stories/*`). On the wedding home it is clear at the top and, once scrolled,
takes on the light of the hour from two variables `home/the-day.tsx` sets on `<html>`
(`--day-now`, `--day-now-ink`; removed when the page unmounts or is hidden).

Trade-offs:

- Navigating between sites (e.g. agency to `/weddings`) is a full page load. Within
  a site, navigation stays client-side.
- With no top-level `app/layout.tsx`, unmatched URLs are served by
  `src/app/global-not-found.tsx` (`experimental.globalNotFound`). `notFound()`
  calls inside a site render that site's own `not-found.tsx`.

## Folder structure

```
src/
  app/
    globals.css                 Tailwind entry: imports tokens + base styles
    global-not-found.tsx        404 for URLs that match no route
    sitemap.ts / robots.ts      SEO: published pages of both public sites, built from the services;
                                robots allows everything (the admin carries its own noindex)
    (main-site)/                agency: root layout + pages at /
    (wedding-site)/weddings/    wedding site: root layout + pages at /weddings
    (admin)/admin/              admin: (studio)/ holds every page behind the login, login/ the sign-in page,
                                logout/ the route that ends the session
  components/
    ui/                         shadcn primitives (generated; minimal edits)
    shared/                     cross-site building blocks (Photo, placeholders, lightbox, …)
      motion-footer/            MotionFooter shell (curtain reveal, ghost or fitted "signature" wordmark) + BackToTop;
                                site-footer.tsx / wedding-footer.tsx fill it with each site's content
    animations/                 GSAP/Lenis client components: reveal-image, parallax,
                                split-reveal, stagger ([data-reveal]/[data-line] groups), marquee,
                                expand-panel, magnetic, scroll-progress, smooth-scroll (getLenis())
    galleries/                  gallery layouts (horizontal, editorial, story, sortable)
    main-site/                  agency-only sections, header, footer (about/ is the about page's wall:
                                window-light.tsx <WindowLight> draws the shadow and the window's sun over
                                anything inside it, aimed at children marked data-light="morning|noon|…"
                                (text to be read goes above it with relative z-20), <WallHeading> is a
                                heading the light falls across; sunset-today.tsx today's sunset, worked
                                out in the browser from lib/sun.ts and SiteSettings.location;
                                contact/enquiry-print.tsx is the contact page's sheet: it turns between the
                                opening photograph, the form and the thank-you; enquiry-form.tsx the form
                                on its back;
                                services/ is the services page's lighting plan:
                                setups.ts one rig per service slug (plain geometry), set-plan.tsx the
                                drawing that moves between them, services-set.tsx the page's stage;
                                home/viewfinder-hero.tsx is the camera-roll hero,
                                home/kind-words.tsx the pinned testimonial reading (featured quotes beside their project's photograph) and drifting cards for the rest;
                                home/instagram-strip.tsx the Instagram wall;
                                home/showreel.tsx the pinned showreel (opens the film in shared/film-dialog.tsx);
                                home/through-the-lens.tsx the pinned camera sequence; its camera
                                prop photo and lens geometry come from stockCameraProp() in data/mock/stock.ts.
                                home/camera-plate.tsx renders that camera shot for both
                                studio-intro.tsx, where it travels down the page, and
                                through-the-lens.tsx, which takes it over when it pins;
                                film.ts holds the film base and sprocket tile shared by the home film
                                strip and the portfolio.
                                portfolio/light-table.tsx is the portfolio's contact sheets with the
                                easel print beside them, used by /portfolio and every category page;
                                contact-strip.tsx one strip of six frames (server-safe, shared by the
                                light table and the project pages); develop-strips.tsx its motion
                                (frames develop, the pencil ring draws); roll-opening.tsx the pinned
                                opening of a project page; category-nav.tsx the category links with counts)
    wedding-site/               wedding-only sections, header, footer
                                (home/the-day.tsx: <TheDay> runs the wedding home's light and clocks,
                                <Hour> is one section of the day; home/story-order.tsx the recent
                                weddings list with its following preview; page-parts.tsx the inner
                                pages' grid: <PageHead> (a fact in the margin, headline and lead) and
                                <Part> (a section with its heading as a side head); package-columns.tsx
                                the collections; story-list.tsx every story with a country filter)
    admin/                      dashboard shell, overview, shared table and form parts, the data provider,
                                and one folder per section (portfolio, weddings, services, packages,
                                enquiries, testimonials, settings) with its manager and dialog
  proxy.ts                      sends anyone without a session from /admin/* to /admin/login
  features/auth/                the admin login: token.ts (signed session cookie), session.ts (requireAdmin),
                                actions.ts (login), password.ts, attempts.ts (five tries, then a wait)
  features/<domain>/            per-domain service (data access) + zod schema
    portfolio/ weddings/ services/ packages/ enquiries/ testimonials/ media/
                                (portfolio/roll.ts: rollOf() lays a project out as a roll of film. Frame
                                order, select and edge numbers derive from the project id, so its strip
                                is the same on /portfolio, its category page and its own page)
    settings/                   settings + team services (studio-level content)
  data/mock/                    typed mock records: the only place fake data lives
    stock.ts                    TEMPORARY Unsplash stand-ins, mapped to assets by id prefix
                                (media.ts → showreel is a TEMPORARY hotlinked Pexels clip)
  types/                        domain models shared by UI, services and mocks
  config/                       site identity, navigation, data-source flag
  hooks/                        small reusable client hooks
  lib/                          utils (cn, format via Intl, seo helpers, gsap setup, simulate, sun.ts sunrise and sunset)
  styles/                       design tokens (tokens.css) and theme scopes (themes.css)
public/images/                  real photography goes here (see public/images/README.md)
docs/                           this documentation
```

## Routes

### Agency: `(main-site)`

| Route | Purpose |
| --- | --- |
| `/` | Home: hero, intro (its camera card travels into the next section), "Through the lens" camera sequence, categories, featured projects, wedding promo, services, studio, kind words (three featured quotes plus drifting cards), showreel (a small window that opens to full screen), Instagram wall (four columns sliding past a pinned title), CTA |
| `/about` | One working day on the studio wall: what we believe, each part beside the person who looks after it, lit in turn by the window (`about/window-light.tsx`); today's real sunset at the studio; every client quote with its project (`#kind-words`, linked from the home page) |
| `/services` | One lighting plan, seen from above, stays in view and is re-rigged for the service being read; index with starting prices; a chapter per service (photograph, description, what's included, price, latest shoot from its portfolio category via `Service.categoryId`); how a commission runs. A service whose slug has no setup in `setups.ts` borrows the window light |
| `/portfolio` | The light table: every published project as a strip of six frames (select ringed), the frame being looked at printed beside the sheet. `useLookedAt` in `light-table.tsx` decides which: it follows the page from the first scroll event until it is still and only then chooses, so it reads live positions and needs no ScrollTriggers |
| `/portfolio/[category]` | The same light table for one category (static params from categories). Reads `params` inside `<Suspense>`, see below |
| `/portfolio/[category]/[project]` | The project's strip from the light table, its select enlarged to full width on scroll; story with sticky credits; "The roll", the whole shoot as a contact sheet whose frames link to the prints below it (`#frame-NN`); next project as its strip. Reads `params` inside `<Suspense>`, see below |
| `/contact` | The enquiry form on the back of a photographic print (simulated submit): the page opens on the photograph, it turns over to the form, and sending turns it face up again with the thank-you. `?service=` (the "Enquire about …" links on `/services`) rings that service; only a small leaf inside the form reads it, in its own `<Suspense>`, so the page stays static and nothing typed is lost |

### Weddings: `(wedding-site)/weddings`

| Route | Purpose |
| --- | --- |
| `/weddings` | Home, "the day in order": seven hours of a wedding day, each a section with its time and moment in a sticky margin (08:30 getting ready: headline and first photographs; 11:40 how we work; 14:00 recent weddings as an order of service; 18:20 golden hour portraits; 20:15 candid photographs and two couples' words; 22:40 films; six weeks later: the gallery, collections and CTA). The page's light shifts from hour to hour as it scrolls |
| `/weddings/portfolio` | Every story as a row: month in the margin, names, place, three photographs from across the day (morning, ceremony, night), summary; client-side filter by country |
| `/weddings/stories/[slug]` | Full-bleed cover with the names low on the left; the day's facts in the margin beside the summary; numbered chapters with sticky text and photographs; quote, film, full gallery, next story. The story reads `params` inside a `<Suspense>` boundary behind a cover-shaped placeholder, so every story link shares one prefetched shell and navigations stay instant |
| `/weddings/packages` | Collections side by side, add-ons, the six steps from hello to gallery, FAQ (each part with a side head) |
| `/weddings/about` | Photographers, what we believe, every couple's quote |
| `/weddings/enquire` | "Check your date": wedding enquiry form (simulated submit) |

### Admin: `(admin)/admin`

| Route | Purpose |
| --- | --- |
| `/admin` | Overview: what needs attention, recent enquiries, quick actions |
| `/admin/portfolio` | Projects CRUD, search/filter, status, gallery reorder |
| `/admin/weddings` | Wedding stories CRUD, gallery reorder |
| `/admin/services` | Services CRUD, order, show or hide |
| `/admin/packages` | Wedding packages CRUD, order, show or hide; add-ons are read-only |
| `/admin/enquiries` | Inbox: search, filter, pagination, status changes; a side panel shows the whole enquiry with reply, call and delete |
| `/admin/testimonials` | Testimonials CRUD, publish toggle |
| `/admin/settings` | Site settings form |

| `/admin/login` | Sign in with the one admin account |
| `/admin/logout` | `POST` only: ends the session |

The admin is marked `noindex` and sits behind a login.

### Login

There is one account and no database. `npm run admin:account` asks for an email and password
and writes `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (scrypt) and `ADMIN_SESSION_SECRET` to
`.env.local`, which git ignores. Run it on each machine, then restart the site. With no
account set up, `/admin` stays locked.

- **Session:** a signed expiry date in an HttpOnly, SameSite=Lax cookie limited to `/admin`,
  good for seven days. The password hash is part of the signing key, so changing the
  password signs every browser out. Signing out clears the cookie in that browser only.
- **Two checks:** `src/proxy.ts` guards every `/admin` address, and `requireAdmin()` runs in
  `(studio)/layout.tsx` before any data is read. A layout does not run again on every
  navigation, so **each future admin Server Action or route handler must call
  `requireAdmin()` itself**.
- **Guessing:** five tries per address, then 15 minutes' wait, counted in memory (one server
  process). The address is the last one in `x-forwarded-for`, so nginx must add it.
- The sample records are also part of the admin's JavaScript files, which are public like all
  scripts. That is harmless for samples; real records must only come through the server.

How it is put together:

- `(admin)/layout.tsx` only sets the theme. `(studio)/layout.tsx` checks the session, loads every
  collection from the services, drafts included, and
  hands them to `AdminDataProvider`. Each route file only mounts its manager from
  `components/admin/<domain>/`.
- A manager owns its list, search and filters; its dialog (or, for enquiries, the side
  panel in `enquiries/enquiry-sheet.tsx`) owns the form. `use-order.ts` moves services
  and packages up and down.
- `useEnquiries()` merges the sample enquiries with any sent from the public forms in
  this browser, so the inbox, the overview and the count in the menu always agree.
- Dialogs are opened from state, not from a Radix trigger. `components/ui/use-return-focus.ts`,
  built into the dialog, sheet and alert dialog, sends focus back to what opened them.
- A `Select` whose trigger shows something other than `<SelectValue>` (the status badges)
  must use `<SelectContent position="popper">`; otherwise its menu opens off the screen.
- Changes made here do not reach the public pages: those are rendered from the mock data.

## Data layer

```
UI component ──▶ feature service ──▶ data/mock (today)
                 (features/*/…service.ts)   └─▶ HTTP API (later)
```

- **Types** live in `src/types`. UI components accept domain types as props and never
  import from `data/mock` directly.
- **Services** (`portfolioService`, `weddingService`, `enquiryService`, …) are the
  only modules that import mock data. Reads return `Promise`s even though mock
  data is synchronous, so callers are already written for a network.
- **Reads** resolve immediately (no artificial delay). Under Cache Components
  that lets pages prerender without Suspense boundaries.
- **`params` on dynamic public routes** (`/portfolio/[category]`,
  `/portfolio/[category]/[project]`, `/weddings/stories/[slug]`) are the exception:
  the page component is not async and hands `params` to a child inside `<Suspense>`
  with a placeholder shaped like the page. Awaiting `params` in the page itself
  brings back Next's "URL data outside of Suspense" insight and makes navigations
  wait. A side effect: an unknown slug on these routes renders the not-found page
  with status 200 and a `noindex` tag, because the shell has already been sent.
- **Writes** (`create`, `update`, `remove`, `reorder…`) wait ~400–700 ms
  (`lib/simulate.ts`) and return the resulting object. They **do not** mutate
  module state: shared module state on a server would leak between requests.
  The caller (admin context or form) holds the result in local state.
- **Public forms** use native inputs from `components/shared/forms/fields.tsx`
  (labelled, inline errors via `aria-describedby`, first invalid field focused on
  submit). Typing `#fail` in a message makes the simulated request fail so the
  error state can be reviewed.
- **Public enquiry forms** call `enquiryService.create()`. Mock mode validates,
  waits, and copies the submission into `localStorage` (`saki.demo.enquiries.v1`, see
  `features/enquiries/demo-submissions.ts`), so it appears at the top of the admin inbox
  in the same browser and survives a refresh until it is deleted there. The UI says plainly
  that nothing was sent.
- **Admin state** is `AdminDataProvider` (`components/admin/admin-data-provider.tsx`),
  initialised by the `(studio)` layout from the services. Changes survive navigation
  between admin pages and reset on refresh.

## Rendering and animation conventions

- Pages and sections are **Server Components** by default; interactivity is pushed
  into small client leaves (`"use client"`).
- Dynamic routes export `generateStaticParams` from service data, so they
  prerender under Cache Components.
- GSAP is registered once in `lib/gsap.ts`; components use `useGSAP` with a scope ref
  so animations are cleaned up automatically.
- The home page's "focus pull" scroll language (text sharpening from blur as it
  crosses the viewport, hairlines drawing in) lives in `lib/scroll-focus.ts`
  (`focusLines`, `focusGroup`, `drawRule`), so every section that uses it moves the same way.
  `components/animations/scroll-focus.tsx` (`ScrollFocus`) applies it to descendants
  marked with `data-sf-*` attributes, so server components can opt in without becoming
  client components.
- Every scroll effect is wrapped in `gsap.matchMedia()` with
  `(prefers-reduced-motion: no-preference)`. The agency home page's pinned
  sequences run on every screen size, with a one-screen phone layout for each
  pinned stage, so phones get the same motion as desktop. Elsewhere, heavy effects
  (horizontal scroll, 3D) still require `(min-width: 1024px)`. Touch devices keep
  native scrolling (Lenis is off there). The project pages' opening also pins on
  every screen size.
- The `live:` Tailwind variant (`globals.css`) applies when JavaScript is running
  (`.js` on `<html>`) and motion is allowed. Use it for a scroll sequence's stage
  layout, so the stage is right from the first paint and the unprefixed classes stay
  the reduced-motion and no-JS layout.
- The layouts (header, footer) outlive each page, so nothing in them may store scroll
  positions in a ScrollTrigger: the next page has another height and the stored
  positions go stale (this once left the footer hidden). `MotionFooter` and
  `ScrollProgress` read the live geometry on scroll and on resize instead.
  `MotionFooter` also keeps no per-element animation state: `drawFooter(footer, progress)`
  redraws every part from one number on each scroll and removes all inline styles once
  the footer is fully uncovered, so no letter can be left behind in its hidden position.
- Content is never hidden by CSS alone. Elements reach their initial animation state
  from JS, so without JS everything is visible.
- Large sequences are built as FLIP: the DOM's resting layout is the final state, and
  the timeline animates *from* a measured start (for example, "Through the lens"
  scales the print to cover the stage, then returns it to the layout). Reduced
  motion and no-JS simply see the resting layout.
- A pinned element is moved by GSAP into a `.pin-spacer`. Next keeps visited routes
  alive in React `<Activity>` and inserts a sibling route before a route's first DOM node,
  so **a route's first DOM node must never be pinned** (React would throw "insertBefore:
  not a child of this node"). The home page wraps its sections in a plain `<div>` for
  this; pin inner elements, never the outermost node of a page.

## Images

`components/shared/photo.tsx` is the single entry point for imagery:

- if a `MediaAsset` has `src`, it renders `next/image` with explicit dimensions and
  `sizes`;
- if not, it renders `ImagePlaceholder`: a tonal, art-directed placeholder that is
  clearly labelled, so placeholder art is never mistaken for client work.

**Temporary stock (preview only).** Until the studio supplies its own photographs,
`data/mock/media.ts → asset()` asks `data/mock/stock.ts` for an Unsplash photo that
matches the asset's subject. Themed pools are keyed by asset-id prefix, and choices are
deterministic so a gallery doesn't repeat until its pool runs out. Those assets get
`stock: true`, and `Photo` overlays a "Temporary stock" mark on them. Heroes inside a
parallax frame use `stockMark={false}` and render `<StockMark>` outside the frame.
Hero credits and both footers also say the images are stock. Team slots never show a
stranger's face: `FIXED` in `stock.ts` gives them faceless role images (camera, checklist,
edit suite), with alt text that says so. `next.config.ts` allows `images.unsplash.com/photo-*` in `images.remotePatterns`.
Set `NEXT_PUBLIC_STOCK_PHOTOS=off` to return to placeholders. To launch, delete
`stock.ts`, the remote pattern and the hook in `asset()`.

Uploaded admin images use object URLs (`blob:`), rendered with `unoptimized`.

## Conventions

- Imports: `@/…` alias; import components directly (no barrel files).
- Dates and prices are formatted with `Intl` (`lib/format.ts`).
- Copy: sentence case, active voice, no "→" in buttons, no all-caps eyebrows.
- Commit messages: plain, no co-author trailers.
