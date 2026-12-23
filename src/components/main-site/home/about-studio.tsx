import Link from "next/link";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { Photo } from "@/components/shared/photo";
import type { TeamMember } from "@/types/team";

/**
 * "The crew", set like a call sheet: the heading beside the copy, then a ruled
 * header and one card per role. As it scrolls in, the rule draws across, the
 * cards lift in one after another while their frames open, alternate cards
 * drift at slightly different speeds for depth, and the text pulls into focus.
 */
export function AboutStudio({ team, city }: { team: TeamMember[]; city: string }) {
  return (
    <section className="section-y-sm border-t border-line" aria-labelledby="studio-title">
      <ScrollFocus className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h2 id="studio-title" data-sf-lines="" className="font-display text-display-md lg:col-span-7">
            A small crew, based in {city}, working wherever the story is
          </h2>
          <div data-sf-group="" className="font-sans lg:col-span-4 lg:col-start-9">
            <p data-sf-focus="" className="leading-relaxed text-muted-foreground">
              Photographers, a producer and a retoucher who work as one crew, for magazines, brands, hotels and families.
              The people you meet on the first call are the people on set, and the people who deliver the final edit.
            </p>
            <Link data-sf-focus="" href="/about" className="link-underline mt-6 inline-block text-sm text-brand">
              Meet the studio
            </Link>
          </div>
        </div>

        {/* call sheet */}
        <div className="mt-16 font-sans lg:mt-20">
          <div className="relative flex items-baseline justify-between pb-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">
            <span data-sf-item="">Call sheet · The crew</span>
            <span data-sf-item="" className="tabular-nums">
              {String(team.length).padStart(2, "0")} on set · {city}
            </span>
            <span data-sf-rule="" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-line" />
          </div>

          <ol data-sf-rise="" className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {team.map((member, index) => (
              <li key={member.id} data-sf-rise-item="">
                <div data-sf-drift={index % 2 ? "8" : "2"}>
                  <div data-sf-frame="" className="relative aspect-[3/4] overflow-hidden">
                    <Photo
                      image={member.portrait}
                      sizes="(min-width: 1024px) 22vw, 45vw"
                      layout="fill"
                      label="minimal"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="text-xs text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                    <h3 className="font-display text-xl leading-snug sm:text-2xl">{member.role}</h3>
                  </div>
                  <p className="mt-1 pl-7 text-sm text-muted-foreground">{member.name}</p>
                  <p className="mt-3 hidden pl-7 text-sm leading-relaxed text-muted-foreground/80 sm:block">{member.bio}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </ScrollFocus>
    </section>
  );
}
