# Photography assets

No real photographs have been supplied yet. For the preview, assets borrow free
**Unsplash stock** (`src/data/mock/stock.ts`). It is labelled "Temporary stock" on the
site and must be replaced before launch. With `NEXT_PUBLIC_STOCK_PHOTOS=off`, images render
as labelled placeholders (`src/components/shared/image-placeholder.tsx`).

To use real work:

1. Export web-sized JPG/WebP/AVIF files (long edge ~2400px, sRGB).
2. Place them in the matching folder:
   - `main-site/`: hero and agency page imagery
   - `portfolio/<project-slug>/`: project covers and galleries
   - `wedding/<wedding-slug>/`: wedding covers and galleries
   - `team/`: studio and team portraits
3. Set `src` on the matching `MediaAsset` in `src/data/mock/*` (later: in the admin / API),
   e.g. `src: "/images/wedding/amara-and-teo/01.jpg"`, and correct `width`/`height`.

Only publish client work with the client's permission. Never use stock photography presented as client work.
