"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { Photo, StockMark } from "@/components/shared/photo";
import { formatDate } from "@/lib/format";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";
import type { Category, PortfolioProject } from "@/types/portfolio";
import { FILM_BASE, SPROCKETS } from "../film";

const pad = (n: number) => String(n).padStart(2, "0");

/** Where the select (the cover) falls in each strip, so the marks don't line up row after row. */
const SELECT_AT = [2, 4, 1, 3, 0];

/** A loop of grease pencil that overshoots its start, as a hand draws it. */
const RING = "M30 7C62 1 95 9 97 41C99 73 76 96 44 95C14 94 2 74 4 46C6 21 25 7 58 5";

interface Sheet {
  project: PortfolioProject;
  category?: Category;
  href: string;
  /** Six frames from the roll, the cover among them. */
  frames: MediaAsset[];
  /** Index of the cover in `frames`. */
  select: number;
  /** Edge number of the first frame. */
  first: number;
}

function toSheets(projects: PortfolioProject[], categories: Category[]): Sheet[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return projects.map((project, index) => {
    const rest = project.gallery.slice(0, 5);
    const select = Math.min(SELECT_AT[index % SELECT_AT.length]!, rest.length);
    const category = byId.get(project.categoryId);
    return {
      project,
      category,
      href: `/portfolio/${category?.slug ?? "work"}/${project.slug}`,
      frames: [...rest.slice(0, select), project.coverImage, ...rest.slice(select)],
      select,
      first: 4 + ((index * 7) % 24),
    };
  });
}

/** What the easel prints, with the caption that belongs to it. */
interface Shown {
  key: string;
  image: MediaAsset;
  title: string;
  /** "Frame 15. Linen shirts drying…" */
  note: string;
  /** "02 / 09" */
  count: string;
}

/**
 * The portfolio as the studio's light table. Every project is one strip of six
 * frames from its roll, its select (the cover) ringed in grease pencil. Beside
 * the sheet (above it on phones) the easel prints whichever frame is being
 * looked at: the strip crossing the middle of the screen, or the frame under
 * the pointer.
 *
 * Motion allowed (every screen size): frames develop left to right as a strip
 * arrives, the ring draws itself, and each new print develops from dark on the
 * easel. Reduced motion keeps the same sheet and easel; prints swap at once.
 */
export function LightTable({ projects, categories }: { projects: PortfolioProject[]; categories: Category[] }) {
  if (projects.length === 0) {
    return (
      <div className="shell py-24">
        <p className="max-w-md text-body-lg text-muted-foreground">
          No published projects here yet. The rest of the portfolio is a click away while this one is being edited.
        </p>
        <Link href="/portfolio" className="link-underline mt-6 inline-block font-sans text-sm text-brand">
          Back to all work
        </Link>
      </div>
    );
  }
  return <Table projects={projects} categories={categories} />;
}

function Table({ projects, categories }: { projects: PortfolioProject[]; categories: Category[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const sheets = toSheets(projects, categories);
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<{ row: number; frame: number } | null>(null);
  const [live, setLive] = useState(false);

  const row = preview?.row ?? active;
  const frame = preview?.frame ?? sheets[row]!.select;
  const sheet = sheets[row]!;
  const image = sheet.frames[frame]!;
  const shown: Shown = {
    key: `${row}-${frame}`,
    image,
    title: sheet.project.title,
    note: `Frame ${pad(sheet.first + frame)}. ${image.alt}`,
    count: `${pad(row + 1)} / ${pad(sheets.length)}`,
  };
  // The selects either side of the one on the easel, fetched ahead so the next print is ready.
  const warm = [sheets[row - 1], sheets[row + 1]].filter(Boolean).map((s) => s!.frames[s!.select]!);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const rows = q("[data-sheet-row]") as HTMLElement[];
      const mm = gsap.matchMedia();

      // The strip crossing the reading line is the one on the easel: mid-screen
      // beside the sheet, just under the easel on phones.
      mm.add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023px)" }, (ctx) => {
        const line = ctx.conditions?.wide ? "55%" : "66%";
        rows.forEach((el, i) =>
          ScrollTrigger.create({
            trigger: el,
            start: `top ${line}`,
            end: `bottom ${line}`,
            onToggle: (self) => self.isActive && setActive(i),
            // A jump past either end of the sheet still leaves the nearest strip on the easel.
            onLeaveBack: i === 0 ? () => setActive(0) : undefined,
            onLeave: i === rows.length - 1 ? () => setActive(i) : undefined,
          }),
        );
      });

      mm.add(MOTION.ok, () => {
        gsap.from(q("[data-easel-inner]"), { opacity: 0, filter: "brightness(0.3)", duration: 1.4, delay: 0.35, ease: "power2.out" });
        rows.forEach((el) => {
          const trigger = { trigger: el, start: "top 88%", once: true };
          gsap.fromTo(
            el.querySelectorAll("[data-develop]"),
            { opacity: 1 },
            { opacity: 0, duration: 0.9, stagger: 0.09, ease: "power2.out", scrollTrigger: trigger },
          );
          gsap.fromTo(
            el.querySelector("[data-ring]"),
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.8, delay: 0.55, ease: "power2.inOut", scrollTrigger: trigger },
          );
        });
      });

      setLive(true);
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="shell grid pb-24 sm:pb-32 lg:grid-cols-12 lg:gap-x-10">
      <Easel shown={shown} warm={warm} />

      <ol className="lg:col-span-6 lg:row-start-1">
        {sheets.map((item, i) => {
          const on = live && i === row;
          const dim = live && i !== row;
          return (
            <li key={item.project.id} data-sheet-row="">
              <article
                className="relative border-t border-line py-7 sm:py-9"
                onPointerLeave={() => setPreview((p) => (p?.row === i ? null : p))}
              >
                <div className="flex items-baseline justify-between gap-6">
                  <h2 className="font-display text-[clamp(1.6rem,2.4vw,2.25rem)] leading-[1.1] text-balance">
                    <Link
                      href={item.href}
                      onFocus={() => {
                        setPreview(null);
                        setActive(i);
                      }}
                      className="transition-colors duration-300 hover:text-brand"
                    >
                      {item.project.title}
                    </Link>
                  </h2>
                  <p className="shrink-0 font-sans text-sm text-muted-foreground tabular-nums">{formatDate(item.project.date, "month")}</p>
                </div>
                <p className="mt-1.5 font-sans text-sm text-muted-foreground">
                  {[item.category?.name, item.project.client, item.project.location].filter(Boolean).join(", ")}
                </p>

                <Strip sheet={item} dim={dim} on={on} onFrame={(f) => setPreview({ row: i, frame: f })} />

                <p className="mt-5 hidden max-w-[52ch] font-sans text-muted-foreground text-pretty sm:block">{item.project.summary}</p>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** One strip of film: six frames between sprocket rows, edge numbers below, the select ringed. */
function Strip({ sheet, dim, on, onFrame }: { sheet: Sheet; dim: boolean; on: boolean; onFrame: (frame: number) => void }) {
  return (
    <Link
      href={sheet.href}
      tabIndex={-1}
      aria-hidden="true"
      className="relative mt-5 block [--bp:clamp(0.6rem,1.1vw,0.95rem)]"
      style={{ backgroundColor: FILM_BASE }}
    >
      <span
        className="absolute inset-x-0 top-0 h-[var(--bp)]"
        style={{ backgroundImage: SPROCKETS, backgroundRepeat: "repeat-x", backgroundPosition: "0 40%", backgroundSize: "auto 62%" }}
      />
      <span
        className="absolute inset-x-0 bottom-0 h-[var(--bp)]"
        style={{ backgroundImage: SPROCKETS, backgroundRepeat: "repeat-x", backgroundPosition: "0 60%", backgroundSize: "auto 62%" }}
      />
      <div className="grid grid-cols-6 gap-[3px] px-[3px] py-[var(--bp)]">
        {sheet.frames.map((image, f) => (
          <div key={image.id} onPointerEnter={(e) => e.pointerType === "mouse" && onFrame(f)} className="group/frame relative aspect-[3/2]">
            <Photo image={image} sizes="(min-width: 1024px) 9vw, 16vw" layout="fill" label="none" />
            <span data-develop="" className="pointer-events-none absolute inset-0 opacity-0" style={{ backgroundColor: FILM_BASE }} />
            <span
              className={cn(
                "pointer-events-none absolute inset-0 bg-black transition-opacity duration-500 ease-cinema motion-reduce:transition-none",
                dim ? "opacity-40" : "opacity-0",
              )}
            />
            <span className="pointer-events-none absolute inset-0 outline-1 -outline-offset-1 outline-transparent transition-[outline-color] duration-200 group-hover/frame:outline-[#f3ecdf]/80" />
            {/* edge print */}
            <span className="absolute top-full left-0.5 flex h-[var(--bp)] items-center font-sans text-[8px] tracking-[0.18em] text-[#c9a26b]/55 tabular-nums sm:text-[9px]">
              ▸ {pad(sheet.first + f)}
            </span>
            {f === sheet.select ? (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={cn(
                  "pointer-events-none absolute -top-[34%] -left-[16%] z-[1] h-[168%] w-[132%] overflow-visible text-brand transition-opacity duration-500",
                  on || !dim ? "opacity-100" : "opacity-70",
                )}
              >
                <path
                  data-ring=""
                  d={RING}
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeDasharray="1 1"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ) : null}
          </div>
        ))}
      </div>
    </Link>
  );
}

/**
 * The enlarger's easel: the frame being looked at, printed in its own
 * proportions as large as the column allows, caption set just under it. A new
 * print develops over the last one once its image has loaded, then the old one
 * is cleared away; the caption always belongs to the print on show.
 */
function Easel({ shown, warm }: { shown: Shown; warm: MediaAsset[] }) {
  const [prints, setPrints] = useState<Array<Shown & { ready: boolean }>>(() => [{ ...shown, ready: true }]);

  if (prints.at(-1)!.key !== shown.key) {
    // Keep the print on show; queue the new one over it.
    const visible = prints.filter((p) => p.ready).slice(-1);
    setPrints(visible[0]?.key === shown.key ? visible : [...visible, { ...shown, ready: false }]);
  }

  useEffect(() => {
    if (prints.length < 2 || !prints.at(-1)!.ready) return;
    const timer = setTimeout(() => setPrints((stack) => (stack.at(-1)!.ready ? [stack.at(-1)!] : stack)), 800);
    return () => clearTimeout(timer);
  }, [prints]);

  const ready = (key: string) => setPrints((stack) => stack.map((p) => (p.key === key ? { ...p, ready: true } : p)));
  const onShow = prints.filter((p) => p.ready).at(-1)!;

  return (
    <aside
      aria-hidden="true"
      className={cn(
        "sticky top-16 z-10 -mx-[clamp(1.25rem,4vw,4rem)] bg-background px-[clamp(1.25rem,4vw,4rem)] pt-2 pb-3 sm:top-20",
        "lg:top-24 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:mx-0 lg:h-[calc(100svh-7.5rem)] lg:self-start lg:p-0",
      )}
    >
      <div
        data-easel-inner=""
        className="relative h-[36svh] [--align:0] [--cap:3.25rem] [container-type:size] lg:h-full lg:[--align:0.5] lg:[--cap:4.5rem]"
      >
        {prints.map((print) => (
          <Print key={print.key} image={print.image} ready={print.ready} onReady={() => ready(print.key)} />
        ))}
        <div
          className="absolute inset-x-0 flex items-start justify-between gap-6 font-sans transition-[top] duration-700 ease-cinema motion-reduce:transition-none"
          style={{
            top: `calc((100cqh - var(--cap) - ${fit(onShow.image).height}) * var(--align) + ${fit(onShow.image).height} + 0.75rem)`,
          }}
        >
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-tight lg:text-xl">{onShow.title}</p>
            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground lg:line-clamp-2">{onShow.note}</p>
          </div>
          <p className="shrink-0 text-sm text-muted-foreground tabular-nums">{onShow.count}</p>
        </div>
      </div>
      <div className="sr-only">
        {warm.map((image) =>
          image.src ? <Image key={image.id} src={image.src} alt="" width={16} height={16} sizes={PRINT_SIZES} loading="eager" /> : null,
        )}
      </div>
    </aside>
  );
}

const PRINT_SIZES = "(min-width: 1024px) 48vw, 92vw";

/**
 * The largest box of the image's proportions that fits above the caption, in
 * container units. `--align` places it: at the top on phones, centred beside the sheet.
 */
function fit(image: MediaAsset) {
  const ratio = (image.width / image.height).toFixed(4);
  const height = `min(100cqh - var(--cap), 100cqw / ${ratio})`;
  return { width: `min(100cqw, (100cqh - var(--cap)) * ${ratio})`, height };
}

function Print({ image, ready, onReady }: { image: MediaAsset; ready: boolean; onReady: () => void }) {
  const placeholder = !image.src;
  const { width, height } = fit(image);

  useEffect(() => {
    // Placeholders have nothing to load: mark them ready once, on mount.
    if (placeholder) onReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={cn(
        "absolute left-0 overflow-hidden bg-surface transition-[opacity,filter,scale] duration-700 ease-cinema motion-reduce:transition-none",
        ready ? "scale-100 opacity-100 brightness-100" : "scale-[1.015] opacity-0 brightness-[0.35]",
      )}
      style={{ width, height, top: `calc((100cqh - var(--cap) - ${height}) * var(--align))` }}
    >
      {image.src ? (
        <>
          <Image src={image.src} alt="" fill sizes={PRINT_SIZES} onLoad={onReady} className="object-cover" />
          {image.stock ? <StockMark /> : null}
        </>
      ) : (
        <ImagePlaceholder seed={image.id} tone={image.tone} alt={image.alt} label="minimal" />
      )}
    </div>
  );
}
