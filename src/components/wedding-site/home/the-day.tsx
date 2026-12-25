"use client";

import { useRef } from "react";
import { MOTION, ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const toMinutes = (time: string) => {
  const [h = "0", m = "0"] = time.split(":");
  return Number(h) * 60 + Number(m);
};
const format = (minutes: number) => {
  const m = Math.round(minutes) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/**
 * The wedding home page as the running order of a wedding day.
 *
 * Each <Hour> carries a time and a light (morning, afternoon, golden, dusk,
 * night...). With motion allowed the page's light is interpolated as you
 * scroll from one hour into the next, and the hour in the margin ticks forward
 * minute by minute towards the next one. That is the page's one orchestrated
 * motion; the opening headline rising on load is the only other. Reduced
 * motion and no-JS see each hour as its own band of colour with a fixed time.
 */
export function TheDay({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const hours = Array.from(root.querySelectorAll<HTMLElement>("[data-light]"));
        if (!hours.length) return;
        // Each hour's own colours, read before going live (live, the sections take theirs from the root instead).
        const tokens = ["bg", "ink", "muted", "line"] as const;
        const lights = hours.map((hour) => {
          const style = getComputedStyle(hour);
          return Object.fromEntries(tokens.map((token) => [token, style.getPropertyValue(`--day-${token}`).trim()])) as Record<
            (typeof tokens)[number],
            string
          >;
        });
        // The site header reads --day-now and --day-now-ink to take on the light of the hour (wedding-header.tsx).
        const html = document.documentElement;
        const clocks = hours.map((hour) => hour.querySelector<HTMLElement>("[data-clock]"));
        // Each hour ticks towards the next one (past midnight counts on), unless it is marked as standing still.
        const spans = hours.map((hour, i) => {
          const from = toMinutes(hour.dataset.time ?? "00:00");
          const nextTime = hour.dataset.until ?? hours[i + 1]?.dataset.time;
          let to = hour.dataset.still !== undefined || !nextTime ? from : toMinutes(nextTime);
          if (to < from) to += 24 * 60;
          return { from, to };
        });

        root.setAttribute("data-day-live", "");
        const update = () => {
          const line = window.innerHeight * 0.55;
          let index = hours.findIndex((hour) => {
            const box = hour.getBoundingClientRect();
            return box.top <= line && box.bottom > line;
          });
          if (index < 0) index = hours[0]!.getBoundingClientRect().top > line ? 0 : hours.length - 1;
          // An hour runs from when its top crosses the line to when its bottom does. The first one
          // starts at the top of the page, which is already past the line, so its clock reads its own time on arrival.
          const box = hours[index]!.getBoundingClientRect();
          const start = Math.max(box.top + window.scrollY - line, 0);
          const end = box.bottom + window.scrollY - line;
          // The light holds through the hour, then turns towards the next over the last third of a screen,
          // text and rules with it, so nothing is left dark on dark. The clock reaches the next time as the turn begins.
          const turnLength = Math.min(window.innerHeight * 0.35, (end - start) / 2);
          const turnStart = end - turnLength;
          const progress = gsap.utils.clamp(0, 1, (window.scrollY - start) / Math.max(turnStart - start, 1));
          const turn = gsap.utils.clamp(0, 1, (window.scrollY - turnStart) / turnLength);
          const here = lights[index]!;
          const next = lights[index + 1] ?? here;
          // Text crosses over in the middle third of the turn, quicker than the light, so it spends little time near the background's tone.
          const textTurn = gsap.utils.clamp(0, 1, (turn - 1 / 3) * 3);
          const mix = (token: (typeof tokens)[number]) =>
            gsap.utils.interpolate(here[token], next[token], token === "bg" || token === "line" ? turn : textTurn);
          const bg = mix("bg");
          const ink = mix("ink");
          root.style.backgroundColor = bg;
          root.style.setProperty("--live-ink", ink);
          root.style.setProperty("--live-muted", mix("muted"));
          root.style.setProperty("--live-line", mix("line"));
          html.style.setProperty("--day-now", bg);
          html.style.setProperty("--day-now-ink", ink);

          clocks.forEach((clock, i) => {
            if (!clock) return;
            const { from, to } = spans[i]!;
            clock.textContent = format(i < index ? to : i > index ? from : from + (to - from) * progress);
          });
        };

        const watch = ScrollTrigger.create({ trigger: root, start: "top bottom", end: "bottom top", onUpdate: update, onRefresh: update });
        update();
        return () => {
          watch.kill();
          root.removeAttribute("data-day-live");
          root.style.backgroundColor = "";
          ["--live-ink", "--live-muted", "--live-line"].forEach((name) => root.style.removeProperty(name));
          html.style.removeProperty("--day-now");
          html.style.removeProperty("--day-now-ink");
          clocks.forEach((clock, i) => clock && (clock.textContent = format(spans[i]!.from)));
        };
      });

      // The opening: the headline rises line by line and the first photograph opens, once.
      mm.add(MOTION.ok, () => {
        const title = root.querySelector<HTMLElement>("[data-day-title]");
        const photo = root.querySelector<HTMLElement>("[data-day-photo]");
        if (!title) return;
        const split = SplitText.create(title, { type: "lines", mask: "lines" });
        const tl = gsap.timeline({ delay: 0.1 });
        tl.from(split.lines, { yPercent: 105, duration: 1.2, stagger: 0.09, ease: "expo.out" }, 0);
        if (photo) {
          tl.fromTo(
            photo,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", clearProps: "clipPath" },
            0.1,
          );
          const image = photo.querySelector("[data-photo] > img");
          if (image) tl.fromTo(image, { scale: 1.15 }, { scale: 1, duration: 2.2, ease: "expo.out", clearProps: "transform" }, 0.1);
        }
        tl.from(root.querySelectorAll("[data-day-intro]"), { opacity: 0, y: 16, duration: 0.8, stagger: 0.08 }, 0.7);
        return () => split.revert();
      });
    },
    { scope: ref },
  );

  return <div ref={ref}>{children}</div>;
}

export type Light = "morning" | "late" | "afternoon" | "golden" | "dusk" | "night" | "after";

/** One moment of the day: its time and name sit in the margin, the content beside it. */
export function Hour({
  id,
  time,
  moment,
  light,
  still = false,
  until,
  className,
  children,
}: {
  id: string;
  time: string;
  moment: string;
  light: Light;
  /** The clock doesn't tick on through this hour (the last one). */
  still?: boolean;
  /** Where the clock stops, when the next hour isn't the same day (the dancing, before "six weeks later"). */
  until?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      data-light={light}
      data-time={time}
      data-still={still ? "" : undefined}
      data-until={until}
      aria-labelledby={`${id}-title`}
      className="relative"
    >
      <div className={cn("shell grid gap-x-10 gap-y-8 py-[clamp(4rem,7vw,6.5rem)] lg:grid-cols-12", className)}>
        {/* The clock stays with you through its hour: under the bar on phones (the grid is one column there, so the row
            itself sticks, full width, on the light of the hour), in the margin from lg. */}
        <div className="sticky top-[calc(4rem+1px)] z-10 -mx-[clamp(1.25rem,4vw,4rem)] -my-3 bg-[var(--day-now,var(--day-bg))] px-[clamp(1.25rem,4vw,4rem)] py-3 lg:static lg:col-span-2 lg:m-0 lg:bg-transparent lg:p-0">
          <div className="flex items-baseline gap-4 lg:sticky lg:top-32 lg:block">
            <p className="font-sans text-[clamp(2rem,4vw,3.75rem)] leading-none font-light tracking-[-0.04em] tabular-nums">
              <span data-clock="" aria-hidden="true">
                {time}
              </span>
              <span className="sr-only">{time}</span>
            </p>
            <p className="font-sans text-sm text-muted-foreground lg:mt-3">{moment}</p>
          </div>
        </div>
        <div className="lg:col-span-10">{children}</div>
      </div>
    </section>
  );
}
