"use client";

import Link from "next/link";
import { useRef } from "react";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { Photo } from "@/components/shared/photo";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { openFrame } from "@/lib/scroll-focus";
import type { TeamMember } from "@/types/team";

/** Resting angles of the cards while they lie in the pile. */
const PILE = [-7, 4, -3, 6];

/**
 * "The crew", set like a call sheet.
 *
 * Desktop (motion allowed): the section arrives with the four role cards lying
 * in a loose pile in the middle of the row. It pins, and scrolling deals them
 * out one at a time: each card travels to its place, straightens, loses its
 * shadow and its photograph settles, then its role, name and note pull into
 * focus; the call-sheet rule draws across and the "on set" count ticks up.
 * Phones and tablets: the cards lift in as their frames open. Reduced motion
 * and no-JS: the dealt row, static.
 */
export function AboutStudio({ team, city }: { team: TeamMember[]; city: string }) {
  const ref = useRef<HTMLElement>(null);
  const total = team.length;
  const pad = (n: number) => String(n).padStart(2, "0");

  useGSAP(
    () => {
      const section = ref.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add(MOTION.desktop, () => {
        const row = q("[data-crew-row]")[0] as HTMLElement;
        const cards = q("[data-crew-card]") as HTMLElement[];
        const count = q("[data-crew-count]")[0] as HTMLElement;
        // Horizontal distance from each card's place to the middle of the row.
        const toPile = (card: HTMLElement) => row.clientWidth / 2 - (card.parentElement!.offsetLeft + card.offsetWidth / 2);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: "+=120%", pin: true, scrub: 0.8, invalidateOnRefresh: true },
        });

        tl.fromTo(q("[data-crew-rule]"), { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", duration: total * 0.6 + 0.4 }, 0);

        cards.forEach((card, i) => {
          const at = i * 0.6;
          gsap.set(card, { zIndex: total - i });
          tl.fromTo(
            card,
            { x: () => toPile(card), y: 24 + i * 6, rotate: PILE[i % PILE.length], scale: 0.86 },
            { x: 0, y: 0, rotate: 0, scale: 1, duration: 1, ease: "power3.inOut", immediateRender: true },
            at,
          )
            .fromTo(
              card.querySelector("[data-crew-frame]"),
              { boxShadow: "0 40px 70px -28px rgb(0 0 0 / 0.75)" },
              { boxShadow: "0 0px 0px 0px rgb(0 0 0 / 0)", duration: 1, ease: "power2.in" },
              at,
            )
            .fromTo(card.querySelector("[data-photo] > img"), { scale: 1.18 }, { scale: 1, duration: 1.2, ease: "power2.out" }, at)
            .fromTo(
              card.querySelectorAll("[data-crew-text]"),
              { opacity: 0, y: 14, filter: "blur(4px)" },
              { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.1, ease: "power2.out" },
              at + 0.7,
            );
        });
        tl.to({}, { duration: 0.5 });

        // "on set" count: a card counts once it is more than halfway dealt.
        tl.eventCallback("onUpdate", () => {
          const dealt = gsap.utils.clamp(0, total, Math.floor((tl.time() + 0.1) / 0.6));
          count.textContent = pad(Math.min(total, dealt));
        });
        count.textContent = pad(0);

        return () => {
          count.textContent = pad(total);
        };
      });

      mm.add(MOTION.phone, () => {
        (q("[data-crew-card]") as HTMLElement[]).forEach((card, i) => {
          const side = i % 2 ? 1 : -1;
          gsap.fromTo(
            card,
            { x: 46 * side, y: 70, rotation: 7 * side, opacity: 0.25 },
            {
              x: 0,
              y: 0,
              rotation: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top 98%", end: "top 55%", scrub: 0.6 },
            },
          );
        });
        (q("[data-crew-frame]") as HTMLElement[]).forEach((frame) => openFrame(frame));
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="section-y-sm border-t border-line lg:flex lg:h-[100svh] lg:min-h-[680px] lg:flex-col lg:justify-center lg:pt-20 lg:pb-8"
      aria-labelledby="studio-title"
    >
      <ScrollFocus className="shell w-full">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h2 id="studio-title" data-sf-lines="" className="font-display text-display-md lg:col-span-7">
            A small crew, based in {city}, working wherever the story is
          </h2>
          <div data-sf-group="" className="font-sans lg:col-span-4 lg:col-start-9">
            <p data-sf-focus="" className="leading-relaxed text-muted-foreground">
              Photographers, a producer and a retoucher who work as one crew. The people you meet on the first call are the people on set,
              and the people who deliver the final edit.
            </p>
            <Link data-sf-focus="" href="/about" className="link-underline mt-5 inline-block text-sm text-brand">
              Meet the studio
            </Link>
          </div>
        </div>

        {/* call sheet */}
        <div className="mt-12 font-sans lg:mt-[clamp(2rem,6svh,4rem)]">
          <div className="relative flex items-baseline justify-between pb-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">
            <span>Call sheet · The crew</span>
            <span className="tabular-nums">
              <span data-crew-count="">{pad(total)}</span> on set · {city}
            </span>
            <span data-crew-rule="" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-line" />
          </div>

          <ol data-crew-row="" className="relative mt-8 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {team.map((member, index) => (
              <li key={member.id}>
                <div data-crew-card="" className="relative will-change-transform">
                  <div data-crew-frame="" className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:h-[min(36svh,22vw)]">
                    <Photo image={member.portrait} sizes="(min-width: 1024px) 22vw, 45vw" layout="fill" label="minimal" />
                  </div>
                  <div data-crew-text="" className="mt-4 flex items-baseline gap-3">
                    <span className="text-xs text-muted-foreground tabular-nums">{pad(index + 1)}</span>
                    <h3 className="font-display text-xl leading-snug sm:text-2xl">{member.role}</h3>
                  </div>
                  <p data-crew-text="" className="mt-1 pl-7 text-sm text-muted-foreground">
                    {member.name}
                  </p>
                  <p data-crew-text="" className="mt-2 hidden pl-7 text-sm leading-relaxed text-muted-foreground/80 sm:block">
                    {member.bio}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </ScrollFocus>
    </section>
  );
}
