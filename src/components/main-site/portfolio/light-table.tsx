"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { StockMark } from "@/components/shared/photo";
import { edgeNumber, rollOf, type Roll } from "@/features/portfolio/roll";
import { formatDate } from "@/lib/format";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";
import type { Category, PortfolioProject } from "@/types/portfolio";
import { ContactStrip } from "./contact-strip";
import { developStrip } from "./develop-strips";

const pad = (n: number) => String(n).padStart(2, "0");

interface Sheet extends Roll {
  project: PortfolioProject;
  category?: Category;
  href: string;
}

function toSheets(projects: PortfolioProject[], categories: Category[]): Sheet[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return projects.map((project) => {
    const category = byId.get(project.categoryId);
    return { ...rollOf(project), project, category, href: `/portfolio/${category?.slug ?? "work"}/${project.slug}` };
  });
}

/** How long a frame has to be looked at before the easel prints it, so strips passing quickly are skipped. */
const DWELL_MS = 110;
/** A pointer over the sheet this soon after a scroll was carried there by the page, not moved by a hand. */
const SCROLLING_MS = 120;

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
 * looked at: the strip crossing the middle of the screen, or the frame the
 * pointer is moved to. A pointer at rest while the page scrolls under it
 * chooses nothing, so scrolling prints one photograph per strip.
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

  const pointer = useRef<{ x: number; y: number } | null>(null);
  const scrolledAt = useRef(0);

  const row = preview?.row ?? active;
  const frame = preview?.frame ?? sheets[row]!.select;
  const [easel, setEasel] = useState({ row, frame });
  useEffect(() => {
    const timer = setTimeout(() => setEasel({ row, frame }), DWELL_MS);
    return () => clearTimeout(timer);
  }, [row, frame]);

  const sheet = sheets[easel.row]!;
  const image = sheet.frames[easel.frame]!;
  const shown: Shown = {
    key: `${easel.row}-${easel.frame}`,
    image,
    title: sheet.project.title,
    // The description is of the studio's own photograph, so it waits while temporary stock stands in.
    note: image.stock ? `Frame ${edgeNumber(sheet, easel.frame)}` : `Frame ${edgeNumber(sheet, easel.frame)}. ${image.alt}`,
    count: `${pad(easel.row + 1)} / ${pad(sheets.length)}`,
  };
  // The selects either side of the one on the easel, fetched ahead so the next print is ready.
  const warm = [sheets[row - 1], sheets[row + 1]].filter(Boolean).map((s) => s!.frames[s!.select]!);

  useEffect(() => {
    const onScroll = () => (scrolledAt.current = performance.now());
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /** The frame under the pointer, if a hand moved it there. */
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const last = pointer.current;
    pointer.current = { x: e.clientX, y: e.clientY };
    if (!last || (last.x === e.clientX && last.y === e.clientY) || performance.now() - scrolledAt.current < SCROLLING_MS) return;
    const target = e.target as Element;
    const over = Number(target.closest<HTMLElement>("[data-sheet-row]")?.dataset.sheetRow);
    const cell = target.closest<HTMLElement>("[data-frame]")?.dataset.frame;
    setPreview((p) => {
      // Between frames of the strip already chosen: leave it be.
      if (cell === undefined) return p?.row === over ? p : null;
      return p?.row === over && p.frame === Number(cell) ? p : { row: over, frame: Number(cell) };
    });
  };

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const rows = q("[data-sheet-row]") as HTMLElement[];
      const mm = gsap.matchMedia();

      // The strip crossing the reading line is the one on the easel: mid-screen
      // beside the sheet, just under the easel on phones.
      const arrive = (i: number) => {
        setActive(i);
        setPreview(null);
      };
      mm.add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023px)" }, (ctx) => {
        const line = ctx.conditions?.wide ? "55%" : "66%";
        rows.forEach((el, i) =>
          ScrollTrigger.create({
            trigger: el,
            start: `top ${line}`,
            end: `bottom ${line}`,
            onToggle: (self) => self.isActive && arrive(i),
            // A jump past either end of the sheet still leaves the nearest strip on the easel.
            onLeaveBack: i === 0 ? () => arrive(0) : undefined,
            onLeave: i === rows.length - 1 ? () => arrive(i) : undefined,
          }),
        );
      });

      mm.add(MOTION.ok, () => {
        gsap.from(q("[data-easel-inner]"), { opacity: 0, filter: "brightness(0.3)", duration: 1.4, delay: 0.35, ease: "power2.out" });
        rows.forEach((el) => developStrip(el.querySelector("[data-strip]")!, { trigger: el }));
      });

      setLive(true);
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="shell grid pb-24 sm:pb-32 lg:grid-cols-12 lg:gap-x-10">
      <Easel shown={shown} warm={warm} />

      <ol
        className="lg:col-span-6 lg:row-start-1"
        onPointerMove={onPointerMove}
        onPointerLeave={() => performance.now() - scrolledAt.current > SCROLLING_MS && setPreview(null)}
      >
        {sheets.map((item, i) => {
          const dim = live && i !== row;
          return (
            <li key={item.project.id} data-sheet-row={i}>
              <article className="relative border-t border-line py-7 sm:py-9">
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

                <ContactStrip
                  roll={item}
                  href={item.href}
                  dim={dim}
                  printed={preview?.row === i ? preview.frame : undefined}
                  className="mt-5"
                />

                <p className="mt-5 hidden max-w-[52ch] font-sans text-muted-foreground text-pretty sm:block">{item.project.summary}</p>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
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
