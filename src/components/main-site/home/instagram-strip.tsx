"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { LightboxGroup, LightboxTrigger } from "@/components/shared/lightbox";
import { Photo } from "@/components/shared/photo";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { focusGroup, focusLines } from "@/lib/scroll-focus";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

const COLUMNS = 4;
/** Grid tracks on desktop: the title takes the middle one. */
const DESKTOP_TRACK = ["lg:col-start-1", "lg:col-start-2", "lg:col-start-4", "lg:col-start-5"];
/** Desktop: [from, to] yPercent per column. Outer columns travel further than inner ones, and neighbours run in opposite directions. */
const TRAVEL: Array<[number, number]> = [
  [0, -44],
  [-36, -6],
  [-4, -36],
  [-44, 0],
];

/**
 * "Notes from the studio": the Instagram feed as a wall of prints.
 *
 * Desktop (motion allowed): the section pins for one screen. The title holds
 * in the centre while four columns of posts slide past it, neighbours in
 * opposite directions and the outer pair faster than the inner, so the wall
 * reads with depth. Hovering a post shows its note; clicking opens it large.
 * Below lg: two columns that drift apart slightly as they pass. Static for
 * reduced motion.
 */
export function InstagramStrip({ posts, handle, url }: { posts: MediaAsset[]; handle: string; url: string }) {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // Deal posts round-robin into the columns; on desktop each column repeats its first posts so it is always taller than the screen.
  const columns = Array.from({ length: COLUMNS }, (_, c) =>
    posts.map((post, index) => ({ post, index })).filter(({ index }) => index % COLUMNS === c),
  );

  useGSAP(
    () => {
      const section = ref.current;
      if (!section || !stage.current) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      // The copy sits inside the pinned stage on desktop, so it has to be sharp by the time the pin starts.
      mm.add({ ok: MOTION.ok, desktop: MOTION.desktop }, (context) => {
        if (!context.conditions?.ok) return;
        const desktop = Boolean(context.conditions.desktop);
        const reverts = (q("[data-ig-title]") as HTMLElement[]).map((title) =>
          focusLines(title, desktop ? { start: "top 95%", end: "top 45%" } : { start: "top 85%", end: "bottom 50%" }),
        );
        const copy = q("[data-ig-copy]")[0];
        if (copy)
          focusGroup(q("[data-ig-item]"), copy, desktop ? { start: "top 80%", end: "top 5%" } : { start: "top 85%", end: "bottom 45%" });
        return () => reverts.forEach((revert) => revert());
      });

      mm.add(MOTION.desktop, () => {
        const cols = q("[data-ig-col]") as HTMLElement[];
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: stage.current, start: "top top", end: "+=100%", pin: true, scrub: 0.8 },
        });
        cols.forEach((col) => {
          const [from, to] = TRAVEL[Number(col.dataset.igCol) % TRAVEL.length]!;
          tl.fromTo(col, { yPercent: from }, { yPercent: to, duration: 1 }, 0);
          // Each print drifts a little inside its frame against the column, like a photograph behind glass.
          const sign = to < from ? 1 : -1;
          tl.fromTo(
            col.querySelectorAll("[data-photo] > img"),
            { yPercent: -6 * sign, scale: 1.14 },
            { yPercent: 6 * sign, scale: 1.14, duration: 1 },
            0,
          );
        });

        // Prints develop as they reach the middle of the screen and dim again towards the edges.
        const shades = q("[data-ig-shade]") as HTMLElement[];
        const setters = shades.map((shade) => gsap.quickSetter(shade, "opacity"));
        let visible = false;
        const observer = new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
        });
        observer.observe(stage.current!);
        const develop = () => {
          if (!visible) return;
          const middle = window.innerHeight / 2;
          const centres = shades.map((shade) => {
            const box = shade.getBoundingClientRect();
            return (box.top + box.bottom) / 2;
          });
          centres.forEach((centre, i) => {
            const distance = Math.min(1, Math.abs(centre - middle) / (window.innerHeight * 0.62));
            setters[i]!(0.04 + distance * distance * 0.62);
          });
        };
        gsap.ticker.add(develop);
        return () => {
          gsap.ticker.remove(develop);
          observer.disconnect();
          gsap.set(shades, { clearProps: "opacity" });
        };
      });

      mm.add(MOTION.phone, () => {
        (q("[data-ig-stack]") as HTMLElement[]).forEach((stack, side) => {
          gsap.fromTo(
            stack,
            { yPercent: side ? 10 : -3 },
            {
              yPercent: side ? -10 : 3,
              ease: "none",
              scrollTrigger: { trigger: stack, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
          // Each print drifts inside its frame against its stack.
          gsap.fromTo(
            stack.querySelectorAll("[data-ig-post] [data-photo] > img"),
            { yPercent: side ? 7 : -7, scale: 1.14 },
            {
              yPercent: side ? -7 : 7,
              scale: 1.14,
              ease: "none",
              scrollTrigger: { trigger: stack, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="instagram-title" className="overflow-x-clip border-t border-line">
      <div ref={stage} className="section-y-sm relative lg:h-[100svh] lg:min-h-[640px] lg:overflow-hidden lg:py-0">
        {/* The title, centred on desktop with the wall moving around it. */}
        <div
          data-ig-copy=""
          className="shell relative z-10 flex flex-col items-start lg:pointer-events-none lg:absolute lg:inset-0 lg:items-center lg:justify-center lg:text-center"
        >
          <div className="lg:w-[clamp(18rem,25vw,26rem)]">
            <p data-ig-item="" className="font-sans text-xs tracking-[0.18em] text-muted-foreground uppercase">
              On Instagram
            </p>
            <h2 id="instagram-title" data-ig-title="" className="mt-5 font-display text-display-md">
              Notes from the studio
            </h2>
            <p data-ig-item="" className="mt-6 max-w-sm font-sans text-base leading-relaxed text-muted-foreground lg:mx-auto">
              Behind the scenes, outtakes, contact sheets and the light we chase between commissions.
            </p>
            <div data-ig-item="" className="mt-8">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-12 items-center gap-3 border border-line px-6 font-sans text-sm text-foreground transition-colors duration-300 hover:border-brand hover:text-brand lg:pointer-events-auto"
              >
                Follow {handle}
                <ArrowUpRight className="size-4 transition-transform duration-500 ease-cinema group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span className="sr-only">(opens Instagram in a new tab)</span>
              </a>
            </div>
          </div>
        </div>

        {/* The wall: two columns on phones, four around the title on desktop. */}
        <LightboxGroup images={posts} label="Instagram posts">
          <div
            data-ig-wall=""
            className={cn(
              "shell mt-14 grid grid-cols-2 items-start gap-3 sm:gap-4",
              "lg:absolute lg:inset-0 lg:mt-0 lg:max-w-none lg:grid-cols-[1fr_1fr_clamp(20rem,28vw,30rem)_1fr_1fr] lg:gap-5",
              "lg:[mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]",
            )}
          >
            {/* Phones pair columns 1+3 and 2+4 into two stacks; on desktop the stacks dissolve and each column takes its own track. */}
            {[0, 1].map((side) => (
              <div
                key={side}
                data-ig-stack=""
                className={cn("grid content-start gap-3 sm:gap-4 lg:contents", side === 1 && "mt-12 lg:mt-0")}
              >
                {columns
                  .map((column, c) => ({ column, c }))
                  .filter(({ c }) => c % 2 === side)
                  .map(({ column, c }) => (
                    <ul key={c} data-ig-col={c} className={cn("grid gap-3 sm:gap-4 lg:row-start-1 lg:gap-5", DESKTOP_TRACK[c])}>
                      {column.map(({ post, index }) => (
                        <li key={post.id} data-ig-post="">
                          <Post post={post} index={index} />
                        </li>
                      ))}
                      {/* Desktop only: repeats so the column never runs short while it slides. */}
                      {column.slice(0, 2).map(({ post }) => (
                        <li key={`${post.id}-echo`} data-ig-echo="" aria-hidden="true" className="hidden lg:block">
                          <div className="relative">
                            <Photo image={post} sizes="15vw" label="none" />
                            <span data-ig-shade="" className="pointer-events-none absolute inset-0 bg-black opacity-0" />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ))}
              </div>
            ))}
          </div>
        </LightboxGroup>
      </div>
    </section>
  );
}

function Post({ post, index }: { post: MediaAsset; index: number }) {
  return (
    <LightboxTrigger index={index} className="relative overflow-hidden">
      <Photo
        image={post}
        sizes="(min-width: 1024px) 15vw, 46vw"
        label="none"
        className="transition-transform duration-700 ease-cinema group-hover/lb:scale-[1.04] group-focus-visible/lb:scale-[1.04]"
      />
      <span data-ig-shade="" aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black opacity-0" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-12 font-sans text-xs leading-snug text-white opacity-0 transition-opacity duration-500 group-hover/lb:opacity-100 group-focus-visible/lb:opacity-100"
      >
        {post.alt}
      </span>
    </LightboxTrigger>
  );
}
