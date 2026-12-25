# Saki Creatives: photography agency, wedding site & admin (frontend)

One Next.js 16 project containing three frontend experiences:

| Experience | URL |
| --- | --- |
| Photography agency | `/` |
| Wedding photography | `/weddings` |
| Admin dashboard (mock data) | `/admin` |

**Frontend-only phase.** There is no backend or database; the admin has a login. Forms and
admin edits are simulated in the browser, and the UI says so. Brand names, contact
details, stories and quotes are placeholder content, and every photograph is a
labelled placeholder until real images are added (see `public/images/README.md`).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

### Admin login

```bash
npm run admin:account   # choose the email and password for /admin
```

Only a hash is saved, in `.env.local` (never committed). Run it on each machine that serves
the site, then restart the site.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): structure, routes, data layer, conventions
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): palettes, type, layout, motion
- [docs/FRONTEND_ROADMAP.md](docs/FRONTEND_ROADMAP.md): phases and status
- [docs/BACKEND_INTEGRATION.md](docs/BACKEND_INTEGRATION.md): how to plug in the API later

## Stack

Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript, Tailwind CSS v4,
shadcn/ui (Radix), GSAP + ScrollTrigger + SplitText, Motion, Lenis, React Hook Form + Zod,
dnd-kit, Lucide, Sonner.
