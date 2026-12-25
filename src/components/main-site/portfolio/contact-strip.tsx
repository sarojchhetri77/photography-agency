import Link from "next/link";
import { Photo } from "@/components/shared/photo";
import { STRIP, edgeNumber, type Roll } from "@/features/portfolio/roll";
import { cn } from "@/lib/utils";
import { FILM_BASE, SPROCKETS } from "../film";

/** A loop of grease pencil that overshoots its start, as a hand draws it. */
const RING = "M30 7C62 1 95 9 97 41C99 73 76 96 44 95C14 94 2 74 4 46C6 21 25 7 58 5";

interface ContactStripProps {
  roll: Roll;
  /** First frame of the roll in this strip (strips hold six; a short last strip ends in unexposed film). */
  start?: number;
  /** The whole strip links here. It repeats a titled link beside it, so it's hidden from assistive tech and skipped by Tab. */
  href?: string;
  /** Each frame links to its print on the page (`#frame-07`). */
  linkFrames?: boolean;
  /** Shade the strip (another strip is on the easel). */
  dim?: boolean;
  /** The frame picked out by the pointer and on the easel: outlined. */
  printed?: number;
  sizes?: string;
  className?: string;
}

/**
 * One strip of film from the contact sheet: six frames between sprocket rows,
 * edge numbers below, the select ringed in grease pencil. Motion hooks: the
 * strip is `data-strip`, each frame's cover `data-develop`, the ring
 * `data-ring` (see develop-strips.tsx) and the select's cell `data-select`.
 */
export function ContactStrip({
  roll,
  start = 0,
  href,
  linkFrames = false,
  dim = false,
  printed,
  sizes = "(min-width: 1024px) 9vw, 16vw",
  className,
}: ContactStripProps) {
  const cells = Array.from({ length: STRIP }, (_, k) => start + k);

  const body = (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[var(--bp)]"
        style={{ backgroundImage: SPROCKETS, backgroundRepeat: "repeat-x", backgroundPosition: "0 40%", backgroundSize: "auto 62%" }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[var(--bp)]"
        style={{ backgroundImage: SPROCKETS, backgroundRepeat: "repeat-x", backgroundPosition: "0 60%", backgroundSize: "auto 62%" }}
      />
      <div className="grid grid-cols-6 gap-[3px] px-[3px] py-[var(--bp)]">
        {cells.map((f) => {
          const image = roll.frames[f];
          if (!image) return <div key={`unexposed-${f}`} aria-hidden="true" className="aspect-[3/2] bg-[#151311]" />;

          const select = f === roll.select;
          const number = edgeNumber(roll, f);
          const cellClass = "group/frame relative block aspect-[3/2]";
          const inner = (
            <>
              <Photo image={image} sizes={sizes} layout="fill" label="none" />
              <span data-develop="" className="pointer-events-none absolute inset-0 opacity-0" style={{ backgroundColor: FILM_BASE }} />
              <span
                className={cn(
                  "pointer-events-none absolute inset-0 bg-black transition-opacity duration-500 ease-cinema motion-reduce:transition-none",
                  dim ? "opacity-40" : "opacity-0",
                )}
              />
              <span
                className={cn(
                  "pointer-events-none absolute inset-0 outline-1 -outline-offset-1 transition-[outline-color] duration-200",
                  f === printed ? "outline-[#f3ecdf]/80" : "outline-transparent",
                  linkFrames && "group-hover/frame:outline-[#f3ecdf]/80 group-focus-visible/frame:outline-[#f3ecdf]",
                )}
              />
              <span
                aria-hidden="true"
                className="absolute top-full left-0 flex h-[var(--bp)] items-center pr-4 pl-0.5 font-sans text-[8px] tracking-[0.18em] text-[#c9a26b]/70 tabular-nums sm:text-[9px]"
                style={{ backgroundImage: `linear-gradient(to right, ${FILM_BASE} calc(100% - 1rem), transparent)` }}
              >
                ▸ {number}
              </span>
              {select ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className={cn(
                    "pointer-events-none absolute -top-[34%] -left-[16%] z-[1] h-[168%] w-[132%] overflow-visible text-brand transition-opacity duration-500",
                    dim ? "opacity-70" : "opacity-100",
                  )}
                >
                  <path
                    data-ring=""
                    d={RING}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              ) : null}
            </>
          );

          return linkFrames ? (
            <a
              key={image.id}
              href={`#frame-${number}`}
              aria-label={`Frame ${number}${select ? ", the select" : ""}: ${image.alt}`}
              data-select={select ? "" : undefined}
              className={cellClass}
            >
              {inner}
            </a>
          ) : (
            <div key={image.id} data-frame={f} data-select={select ? "" : undefined} className={cellClass}>
              {inner}
            </div>
          );
        })}
      </div>
    </>
  );

  const stripClass = cn("relative block [--bp:clamp(0.6rem,1.1vw,0.95rem)]", className);
  const style = { backgroundColor: FILM_BASE };

  return href ? (
    <Link href={href} data-strip="" tabIndex={-1} aria-hidden="true" className={stripClass} style={style}>
      {body}
    </Link>
  ) : (
    <div data-strip="" className={stripClass} style={style}>
      {body}
    </div>
  );
}
