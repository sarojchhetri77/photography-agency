# Photography assets

No real photographs have been supplied yet. For the preview, assets borrow free
**Unsplash stock** (`src/data/mock/stock.ts`). It is labelled "Temporary stock" on the
site and must be replaced before launch. With `NEXT_PUBLIC_STOCK_PHOTOS=off`, images render
as labelled placeholders (`src/components/shared/image-placeholder.tsx`).

The home page's "Through the lens" opening also uses a stock camera photo as a prop
(`stockCameraProp()`). To swap it, shoot a camera lens-on against a plain backdrop, then
update `lens` (centre of the front glass, as fractions of the image) and `glass` (glass
radius, as a fraction of the width). If they're off, the push-in drifts away from the lens.

The "Through the lens" print is a real photograph: `main-site/mardi-himal-base-camp.jpg`
(`lensFeature` in `src/data/mock/media.ts`). Swap the file or that asset to change it.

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

The home page showreel is a **temporary Pexels stock clip**, hotlinked from videos.pexels.com
(see `showreel` in `src/data/mock/media.ts`, labelled "Temporary stock"). Replace it with the
studio's own reel: put a short muted loop (720p, a few MB) and the full film under `/public/video`
and point `previewUrl` and `videoUrl` at them.
