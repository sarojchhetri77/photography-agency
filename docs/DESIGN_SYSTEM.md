# Design system

Two public identities share one family resemblance: **cinema at night** for the
agency, **the same light at golden hour** for weddings. The admin is a quiet
workspace that borrows the brand's type and accent.

> Brand names (Saki Creatives / Saki Weddings), contact details and all imagery
> are placeholders. Change them in `src/config/site.ts` and `public/images/`.

## Principles

1. **The photograph is the hero.** Type and UI frame the image and never compete
   with it. Generous negative space, few borders, no decorative gradients.
2. **One memorable language per site.** The agency speaks camera: the viewfinder
   hero and the "Through the lens" sequence share frame marks, readouts and a shutter. The wedding home tells a wedding
   day in order: each section is an hour, its time ticking in the margin while the page's light moves from morning to night. Everything around them stays disciplined.
3. **Editorial asymmetry over grids of cards.** Compositions offset images, mix
   aspect ratios and let text sit in the gutters. Card grids appear only in the admin.
4. **Motion answers the scroll or a person's action.** No looping decoration. All
   motion has a reduced-motion equivalent. The hero's camera roll is the one timed
   exception: it pauses on hover, off screen and from its pause button, and never
   advances with reduced motion.
5. **Typeset, don't decorate.** Headlines are set in one style and colour. No single
   accent word in italic or brand colour, no dot-and-tracked-caps eyebrows, no pill
   buttons with sliding arrows. Character comes from size, measure and line breaks.
6. **Honest placeholders.** Missing photography renders as labelled tonal frames,
   never as stock images presented as client work. While a stock stand-in
   fills a frame (`image.stock`), the easel note and gallery captions show only the
   frame number: the written description belongs to the real photograph.

## Colour

### Agency: `data-site="main"`

| Token | Hex | Use |
| --- | --- | --- |
| `--ink` | `#171513` | Page background (warm charcoal) |
| `--ink-raised` | `#211E1B` | Raised surfaces, menus, dialogs |
| `--ink-line` | `#35302B` | Hairlines and borders |
| `--ivory` | `#EEE6D8` | Primary text |
| `--ivory-dim` | `#A39A8C` | Secondary text (6.4:1 on ink) |
| `--champagne` | `#CDB78E` | Accent: links on hover, focus ring, small marks |

### Weddings: `data-site="wedding"`

| Token | Hex | Use |
| --- | --- | --- |
| `--linen` | `#EEEDE8` | Page background (morning ivory: cool, not cream) |
| `--sand` | `#E3DDD1` | Panels (footer, the highlighted collection), image mats |
| `--champagne-deep` | `#B39465` | Ornament and rules only (not body text) |
| `--umber` | `#6B5140` | Soft brown: accents, links |
| `--cocoa` | `#2B2623` | Primary text |
| `--taupe` | `#6B635B` | Secondary text (5.4:1 on linen) |

The wedding palette deliberately has **no terracotta or clay accent**. Warmth comes
from browns and champagne.

#### The light of the day (wedding home)

Each `<Hour>` carries `data-light`; the tokens live in `globals.css` and map onto
`--foreground`, `--muted-foreground` and `--line` inside the section, so shared
components restyle with the hour. Reduced motion and no-JS show each hour as its own band.

| Light | Background | Text | Secondary | Rules |
| --- | --- | --- | --- | --- |
| `morning`, `after` | `#EEEDE8` | `#2B2623` | `#6B635B` | `#D5D1C7` |
| `late` | `#EBE6DD` | `#2B2623` | `#6B6157` | `#D6CDBF` |
| `afternoon` | `#E6DCCB` | `#2B2623` | `#66594B` | `#D0C2AB` |
| `golden` | `#D8BA88` | `#2A2119` | `#57432E` | `#C2A26F` |
| `dusk` | `#4A3B3F` | `#F1E8DC` | `#CDBFB2` | `#66555A` |
| `night` | `#1E1B23` | `#EEE6DA` | `#A99F96` | `#3A3440` |

### Admin: `data-site="admin"`

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#F6F4F0` | Workspace background |
| `--card` | `#FFFFFF` | Panels and tables |
| `--rule` | `#E4DFD6` | Borders |
| `--graphite` | `#1F1C19` | Text, primary buttons |
| `--stone` | `#6E665C` | Secondary text |
| `--sidebar` | `#1B1917` | Navigation rail |
| `--brass` | `#9C7F4E` | Active indicators |

Status colours (admin only): new `#3E6A8A`, contacted `#8A6A2E`,
booked `#3F6E4E`, archived `#7A746C`, destructive `#A23B2C`.

All three palettes map onto shadcn's semantic variables (`--background`,
`--foreground`, `--primary`, `--muted-foreground`, `--border`, `--ring`, …) in
`src/styles/themes.css`, so shadcn primitives restyle automatically.

## Typography

| Role | Agency | Weddings | Admin |
| --- | --- | --- | --- |
| Display | **Bodoni Moda**: high-contrast didone, cinematic and editorial | **Hanken Grotesk** light (300, tight tracking): headlines, names, times and prices | Bodoni Moda (wordmark only) |
| Text | Hanken Grotesk | Newsreader roman (text optical size): paragraphs, quotes, places | Hanken Grotesk |
| UI / small labels | Hanken Grotesk | Hanken Grotesk | Hanken Grotesk |

Scale (fluid, `clamp`) follows a ~1.333 ratio:

| Step | Size | Typical use |
| --- | --- | --- |
| `display-xl` | clamp(3.5rem, 11vw, 11rem) | Hero headline |
| `display-lg` | clamp(2.75rem, 6.5vw, 6.5rem) | Section statements |
| `display-md` | clamp(2rem, 4vw, 3.75rem) | Page titles |
| `display-sm` | clamp(1.5rem, 2.4vw, 2.25rem) | Sub-heads, quotes |
| `body-lg` | 1.25rem / 1.6 | Lead paragraphs |
| `body` | 1rem / 1.65 (serif 1.75) | Text |
| `small` | 0.875rem / 1.5 | Captions, metadata |

Rules:

- Headlines use `text-wrap: balance`; paragraphs use `text-pretty` and stay under ~70ch.
- No all-caps tracked "eyebrow" labels. Metadata (location, date) is set in small
  sentence-case text in the secondary colour.
- No single-word colour or italic accents inside headlines. The wedding site sets its headlines and clock times in
  light Hanken Grotesk (300, tight tracking) and its paragraphs and quotes in Newsreader
  roman: no italics, no centred hero, everything left-aligned to the content column.
- Numbers in tables and prices use `tabular-nums`.

## Layout

- 12-column grid, `max-width: 1600px`, side gutters `clamp(1.25rem, 4vw, 4rem)`.
- Section rhythm: `clamp(6rem, 14vw, 12rem)` vertical spacing on the agency site.
- Wedding pages: every page shares the home page's grid, a two-column margin and ten
  columns of content (the header's links start where the content does). Inner pages open
  with `<PageHead>`: one useful fact in the margin (how many weddings, the starting price,
  where we're based, the booking year), then a light sans headline written as a sentence and a
  Newsreader lead. Later sections are `<Part>`s whose heading is a side head in the margin,
  held in view on large screens. No centred blocks, no italics, no card grids; hairlines only
  where they divide rows of a list. The footer follows the same grid and sets the name
  "Saki Weddings" in light Hanken across its full width.
- Images bleed to the viewport edge at key moments (hero, featured gallery, story
  covers). Elsewhere they sit off-grid (e.g. columns 2–7 and 9–12) for asymmetry.
- Radius: **0** for photographs and public UI. Admin uses a small radius (6px) for
  controls only.

## Motion

| Moment | Library | Behaviour | Reduced motion |
| --- | --- | --- | --- |
| Viewfinder hero (agency home) | GSAP timeline + ScrollTrigger pin + CSS | Full-screen featured photo with viewfinder marks; headline in the sans (Hanken Grotesk 500, tight tracking) bottom-left. Intro: the frame opens from a letterbox slit while the photo settles from 1.2×, headline lines rise from masks, readouts and selector fade up. Scroll (every screen size): pinned for 90% of a screen, the frame pulls back to 0.84× (anchored low, photo counter-zooms 1.14×), copy lifts away in turn and the legibility shade fades so it ends as a clean print. Camera roll: the selector line is the timer (6.5s, pauses in place, pauses once scrolled); each change fires a shutter and updates readouts and the counter. Transforms and opacity only | Static first frame; selector swaps frames without the shutter; no auto-advance, no pin |
| Split headlines | GSAP SplitText | Lines rise from a mask on enter | Static |
| Image reveal | GSAP + ScrollTrigger | Clip-path wipe + slight scale settle | Static |
| Parallax | ScrollTrigger scrub | ±8–12% y-offset. `Parallax` (whole element) md+ only; `ParallaxFrame` (photograph drifting inside a fixed frame) on every screen size | None |
| Studio intro (home) | ScrollTrigger scrub | Each line of the paragraph pulls into focus (blur 5px → 0, exposure 16% → 100%) as it crosses the viewport; the wide photo opens from an inset frame while drifting. Every screen size: the camera card (top right on desktop, last in the section on phones) holds below the header while the page scrolls past, then grows to fill the screen as "Through the lens" rises, landing on that section's identical opening shot (shared `CameraPlate`, same geometry) the moment it pins; that section hides its own camera until then (`data-camera-arriving`) | Static paragraph, photo and camera card |
| What we photograph (home) | ScrollTrigger pin + scrub | Focus dial, every screen size: the disciplines sit beside a focus scale with one large framed photograph (viewfinder corners, 01 / 06 counter); on phones the stage stacks title, frame, caption and list so it fits one screen. The frame opens from an inset as the section rises, then it pins and each stretch of scroll wipes the next photograph up over the last (settling from a 1.18 zoom while the outgoing one drifts up); the brass marker, active name and caption flip at the midpoint of each wipe. | No pin, pointing at or focusing a name switches the frame |
| Through the lens (home) | ScrollTrigger pin + scrub | Camera sequence, every screen size: it opens on a real camera, lens-on, in a studio pool of light; scrolling pushes into the front glass at a constant rate (geometric scale about the measured lens centre, about one screen of scroll) until it fills the screen; inside, an eight-blade iris opens on a full-bleed frame (f/16 → f/2.8 readout), a viewfinder HUD draws in (corners, thirds, exposure and distance scales), focus pulls from a 16px blur to sharp and locks ("AF lock"), the shutter fires (curtains + flash, frame counter 36 → 35), then the frame FLIPs back into a tilted print beside the copy (above it on phones, sized so print and copy fit one screen; short phones drop the paragraph) | Static print + copy (the resting layout) |
| Selected work (home) | ScrollTrigger pin + scrub | Film strip through a gate, every screen size: sprocketed film base, edge-printed frame numbers, viewfinder corners marking the gate at centre. The strip feeds in from the right as the section rises, then pins; each stretch of scroll advances one frame with an ease-in-out so it settles on every frame. The frame in the gate is lit, neighbours fall into shadow by distance; caption and frame counter follow; the roll ends on an unexposed "See every project" frame. | Native horizontal scroll with captions |
| Showreel (home) | ScrollTrigger pin + scrub | Every screen size: the reel plays silently in a small centred 16:9 window (a third of the width on desktop, two fifths on phones) between the words "Show" and "reel"; scrolling opens the window (clip inset) to the full screen while the footage settles from a 1.25 zoom and the words slide out to the edges and fade; at full size a shade rises and the title and a "Watch with sound" button arrive, opening the film player. The muted loop plays only while on screen | Poster frame, no autoplay; the button still opens the player |
| Portfolio light table | ScrollTrigger + CSS | Every project is one strip of six frames from its roll on film base, sprockets top and bottom, edge numbers below; its select (the cover) is ringed in champagne grease pencil. Beside the sheet (sticky, above it on phones) the easel prints the frame being looked at in its own proportions, caption set under the print: it keeps its print for as long as the page is moving and changes once when the page comes to rest, to the frame under the mouse (outlined on its strip), or that strip's select if the mouse is on its words. With no mouse on the sheet, as on phones, it is the select of the strip at the reading line (mid-screen on desktop, just under the easel on phones). Between scrolls the mouse can be moved from frame to frame (110ms on a frame prints it). Every screen size: frames develop left to right as a strip arrives, the ring draws itself, and the easel's prints move the way the page went (about 0.9s, CSS transitions, once the new image has loaded): after scrolling down, the next print rises into the frame behind a soft edge while the last carries on up beneath it, blurred and darkened so only one photograph is ever clear; after scrolling back up it runs in reverse. A print's place follows from its order on the sheet, so an interrupted change turns round without a jump. All prints share one frame, which glides to the new proportions with the caption under it, so two shapes never show round each other; caption words that don't change stay put; the easel develops on load. Strips other than the one on the easel dim to 60% | Same sheet and easel; prints swap at once, rings already drawn |
| Project page opening | ScrollTrigger pin + scrub | Every screen size: the page opens on the project's own strip under its title. Pinned for 120% of a screen while the ringed frame lifts out of the strip and is printed up to the full width of the page; the title and the rest of the strip fall away. On load the title lines rise, the strip develops and the ring draws. Below 1024px the strip runs off the screen at twice its width, slid so the select is in view. Transforms, clip-path and opacity only | Title, facts and strip in normal flow, then the select at full width; no pin |
| Project page strips | ScrollTrigger (`DevelopStrips`) | "The roll" and the next project's strip develop as they arrive, like the light table. The story uses `ScrollFocus` | Frames shown, rings drawn |
| Wedding promo (home) | ScrollTrigger scrub | An ivory album page opens out of the dark one (clip inset → full bleed); the headline pulls into focus; three frames at three depths: the large one opens from an inset while the two small ones drift at their own speeds (`data-sf-drift`) | Static page and frames |
| Services, About, Kind words, Instagram (home) | ScrollTrigger scrub via `ScrollFocus` | Same focus-pull language: headings sharpen line by line, service rows draw their hairline then sharpen number, name and price, the crew call sheet (every screen size: pinned; on phones, where the section is taller than the screen, it holds once the cards are in view; the four role cards arrive as a loose pile of prints and scrolling deals them out one at a time, each straightening, losing its shadow and settling its photograph, then its text pulls into focus while the rule draws and the "on set" count ticks 00 → 04; on phones the deal lands in two rows of two), kind words (every screen size: three featured quotes pinned, each beside a photograph from its shoot; the photograph wipes up over the last while the quote develops word by word from faint and soft to sharp, the author and project link settle in, then the quote lifts away for the next; a 01 / 03 counter and a clickable rail let people skip ahead; on phones the photograph sits above the quote; every other quote runs as cards in two rows drifting in opposite directions, paused on hover or focus, a scrollable row for reduced motion), "Notes from the studio" (every screen size: pinned for one screen; the title, sharp before the pin starts, holds in the centre while four columns of posts slide past it, neighbours in opposite directions and the outer pair faster than the inner, edges fading through a mask; each print drifts inside its frame against its column and develops (a black shade lifts) as it nears the middle of the screen, dimming again towards the edges; hovering one print dims the rest and shows its note, click opens the lightbox; on phones the four columns run full width and the title sits on a soft panel over them; no blur on photographs) | Static |
| The day in order (wedding home) | ScrollTrigger + SplitText | On load the headline rises line by line from masks, the main photograph opens from the bottom (clip) while settling from 1.15×, and the intro, buttons and second photograph fade up. On scroll the page's light holds through each hour, then turns to the next hour's over the last third of a screen (background and rules linearly, text over the middle third so it never sits on its own tone); the header follows it. Each hour's clock in the margin ticks from its time to the next hour's (the dancing stops at 00:30; "six weeks later" stands still). Headings pull into focus and photographs open or drift through `ScrollFocus`. Recent weddings: on lg+ a sticky 4:5 preview crossfades to the row that's hovered or focused; phones show a thumbnail per row | Bands of colour, fixed times, static headline and photographs |
| Wedding header | CSS + motion/react | Name, links, booking status and "Check your date" on the page grid, all in Hanken (name 17px 500, links and button 14px, status 13px). Clear at the top of the home page, then it takes on the hour's light frame by frame; elsewhere a solid bar. Phones: a two-hairline icon (the same as the agency site's, crossing into the close mark once the menu lands) opens a full-screen list that drops down like a blind (clip from the top), in the hour's light on the home page; each page has a one-line note in Newsreader, the action sits full width at the bottom | Menu fades in, no blind |
| Wedding stories | ScrollTrigger toggles | Sticky image cross-fades with each chapter | Plain list |
| Reading progress | Scroll listener + quickSetter | 2px champagne/umber hairline across the top, both public sites | Hidden |
| Group entrances (`Stagger`) | ScrollTrigger, once | `[data-reveal]` items rise 28px and fade in, staggered; `[data-line]` hairlines draw from the left | Static |
| Velocity marquee | gsap.ticker + ScrollTrigger | Huge display type (alternate words outlined) drifts sideways, speeds up and leans with scroll velocity, follows scroll direction. Decorative, `aria-hidden` | Static row |
| Scene change (`ExpandPanel`) | ScrollTrigger scrub | Light panel grows from an inset rounded card to full bleed, md+ | Full bleed |
| Lighting plan (services) | GSAP tween + ScrollTrigger toggles | A studio floor drawn from above: light, shadow, sitter and camera are the same few pieces for every service. When another service is being read (its chapter crosses the reading line, or its name is pointed at or focused in the index) they are carried to their new marks in 1.15s, turning the short way round, while the light dips to 30% and comes back up; the fixed set (doorway, window, table, stair) fades out and the next one in. On load the lamp strikes with one flicker. Same on every screen size: beside the text from lg with its note underneath; below that it stays above the text (28svh) with the note at its side and the labels dropped. On a phone held sideways it scrolls away with the page | Plan changes at once, no flicker |
| Services chapters, commission steps | `ScrollFocus` | Names pull into focus, photographs open from an inset, step rules draw in; the latest shoot's strip develops | Static |
| Window light (about) | Canvas + scroll listener | A plaster wall in shadow with one window. The patch of sun, four panes by three, falls on each photograph in turn and crosses the wall between them: slanting down to the right in the morning, near level at noon, down to the left and amber late in the day, then gone, when the only light is the screen in the last photograph. It really lights what is under it (prints, plaster, the headings' letters) and the prints' cast shadows lean with it. On load the sun comes in over 2.4s. Same on every screen size, nothing pinned; drawn from the page's live position, so it can't fall out of step | The light doesn't travel: it dims and comes up again on each photograph. No-JS: an evenly lit wall |
| Enquiry print (contact) | GSAP timeline | The page opens on a print; after about a second (on phones, once it's on screen) it turns over about its upright axis, darkening slightly edge-on, and the enquiry form is on its back. Starting to use the form finishes the turn at once. Choosing a type of photography draws a pencil loop round it. Sending turns the sheet face up, on a photograph of the kind chosen with the thank-you in its margin. The side changes while the sheet is edge-on, so only one is ever in the page. Same on every screen size | The form straight away, sides change without turning; the loop appears drawn |
| Footer curtain reveal | CSS sticky + scroll listener | On lg+ screens at least 720px tall, if the footer measurably fits (`data-fits`), it sits sticky under `<main>`, which lifts away. While it's uncovered: content settles up, items rise in turn and the wordmark's letters climb out of their masks. Agency site: the "Saki Creatives" signature is set in full across the bottom, its size fitted to the content width so every letter shows at any screen size. Wedding site: two letter-spaced ribbons tilt into place (−3° / +2.2°) and a ghost wordmark rises from the bottom edge | Normal footer, all visible |
| Footer spotlight | gsap.quickTo on CSS vars | Soft brand-tinted light follows the pointer over a faint 88px grid | None |
| Magnetic buttons | gsap.quickTo | Footer CTAs lean toward the cursor, spring back on leave (fine pointers) | None |
| Menus, lightbox | Motion | Fade/translate 200–450 ms, ease-out | Opacity only |
| Agency menu button | Motion | Phones and tablets: a two-hairline icon opens the full-screen menu, which drops like a blind; once it lands, the same two lines cross into the close mark in the same spot | Lines appear already crossed |

### Phones and tablets

The agency home page runs the desktop sequences on every screen size: the hero pull-back, the camera that travels into "Through the lens", the focus dial, the film gate, the showreel window, the crew deal, the kind words reading and the Instagram wall all pin and scrub exactly as on desktop. Each pinned stage has a one-screen phone layout (stacked instead of side by side, sized from `svh`) so nothing is cut off while it holds.

`MOTION.phone` (below 1024px) is still used for small adjustments, such as `data-sf-drift` running at 70% of the desktop amount.

- **Window light (about)**: the same light and scroll as on desktop. Prints still step from left to right down the page; on phones held sideways the words sit beside a print sized to the screen's height.
- **The day in order (wedding home)**: everything runs as on desktop (light, header, ticking clocks, focus and drift). The one change is where the clock sits: the grid is one column, so each hour's time and moment stick full width under the bar on the hour's light, and the next hour's row pushes it away.
- **Wedding story cover and about photograph**: the photograph drifts inside its frame (`ParallaxFrame`), as on desktop.

`ScrollTrigger.config({ ignoreMobileResize: true })` keeps triggers from re-measuring as the mobile address bar slides.


Easing: `power3.out` / `expo.out` / `cubic-bezier(0.22, 1, 0.36, 1)` for entrances, `expo.inOut` for hairlines drawing in, and `none` for scrubbed scroll.

Rules: motion follows the scroll or marks an arrival. Nothing loops for attention except
the marquee, which only runs while it's on screen. The agency home page and the
project pages' opening pin on every screen size; elsewhere pinning, scrubbed clip-paths and 3D run on md/lg+ only. Every effect is set up inside `gsap.matchMedia()`, so content is never
hidden without JS or with reduced motion.

## Components (public)

- **Photo**: image or labelled placeholder, fixed aspect ratio (no CLS).
- **Image placeholder**: tone-based light study + grain + caption ("Image to come").
- **Header**: transparent over heroes, solid after scroll; it stays in place while the page scrolls (it never slides away); full-screen mobile menu.
- **Lightbox**: keyboard (←/→/Esc), swipe on touch, focus-trapped.
- **Forms**: underline inputs on public sites, labelled, inline errors, focus on first error.
- **Print paper** (`print-paper`, `print-back`, `ruled` in globals.css): the contact page's sheet. `print-paper` re-points the theme tokens to ink on ivory, so shared fields work on it unchanged, and adds one ink of its own, `--stamp` #3b3d8a, used for the studio stamp, the pencil loop and links on the paper. `print-back` is the paper maker's faint repeating mark; `ruled` draws a line under every line of a textarea.

## Accessibility floor

Visible `:focus-visible` rings (champagne / umber / graphite), a skip link on every
site, semantic landmarks, alt text for every asset (placeholders expose their
description via `role="img"`), keyboard-operable dialogs and galleries, and touch
targets of at least 44px on mobile.
