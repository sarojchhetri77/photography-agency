import type { Metadata } from "next";
import Link from "next/link";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { SunsetToday } from "@/components/main-site/about/sunset-today";
import { type TimeOfDay, WallHeading, WindowLight } from "@/components/main-site/about/window-light";
import { Photo } from "@/components/shared/photo";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { settingsService } from "@/features/settings/settings.service";
import { teamService } from "@/features/settings/team.service";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types/engagement";
import type { Category, PortfolioProject } from "@/types/portfolio";
import type { TeamMember } from "@/types/team";

export const metadata: Metadata = pageMetadata({
  title: "About the studio",
  description: "Who we are, how a day with us runs and what we believe a photograph should do.",
  path: "/about",
});

/**
 * What we believe, in the order a shoot day tests it, each part with the person
 * who looks after it. The prints step across the wall from left to right, the
 * way the light does.
 */
const DAY: Array<{ light: TimeOfDay; memberId: string; title: string; text: string; print: string; words: string }> = [
  {
    light: "morning",
    memberId: "team_producer",
    title: "Story before frames",
    text: "We plan a sequence, not a shot list. Every commission starts with a conversation and a written treatment, so by the time we arrive the day already has a beginning, a middle and an end. Even a single portrait does.",
    print: "mr-[16%] sm:mr-[38%] lg:col-span-5 lg:mr-0",
    words: "lg:col-span-5 lg:col-start-7",
  },
  {
    light: "noon",
    memberId: "team_lead",
    title: "Small crew, calm set",
    text: "Fewer people means more trust. The photographs are better when nobody in front of the camera is performing for a room.",
    print: "ml-[6%] mr-[10%] sm:ml-[14%] sm:mr-[24%] lg:col-span-5 lg:col-start-3 lg:mx-0",
    words: "lg:col-span-5 lg:col-start-8",
  },
  {
    light: "golden",
    memberId: "team_second",
    title: "Wait for the light",
    text: "We schedule around the sun, not the other way round. It’s the cheapest production value there is.",
    print: "ml-[10%] mr-[6%] sm:ml-[24%] sm:mr-[14%] lg:col-span-5 lg:col-start-7 lg:row-start-1 lg:mx-0",
    words: "lg:col-span-4 lg:col-start-2 lg:row-start-1",
  },
  {
    light: "dark",
    memberId: "team_post",
    title: "Finished by hand",
    text: "By now the sun has gone, and the only light left is the screen. Every frame we deliver is graded and retouched on its own, never batch-processed.",
    print: "ml-[16%] sm:ml-[38%] lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:ml-0 lg:justify-self-end",
    words: "lg:col-span-4 lg:col-start-3 lg:row-start-1",
  },
];

export default async function AboutPage() {
  const [settings, team, testimonials, projects, categories] = await Promise.all([
    settingsService.get(),
    teamService.getAll(),
    testimonialService.getAll({ scope: "agency" }),
    portfolioService.getAll(),
    portfolioService.getCategories(),
  ]);
  const others = team.filter((member) => !DAY.some((part) => part.memberId === member.id));

  return (
    <>
      <WindowLight>
        <header className="shell relative flex min-h-svh flex-col justify-between pt-32 pb-12 sm:pt-40 sm:pb-16">
          {/* Where the first sun falls. */}
          <div
            data-light="first"
            aria-hidden="true"
            className="absolute top-[16%] left-[18%] h-[52%] w-[74%] sm:left-[41%] sm:h-[60%] sm:w-[34%]"
          />
          <WallHeading
            as="h1"
            className="font-display text-[clamp(3.25rem,9.6vw,10.5rem)] leading-[0.92] tracking-[-0.025em] max-sm:text-[15.5vw]"
          >
            A small studio that waits for the light
          </WallHeading>
          <p className="relative z-20 mt-12 max-w-[38ch] font-sans text-lg leading-relaxed text-pretty sm:text-xl lg:self-end">
            {settings.agencyName} is a photography studio in {settings.city}. We work with editors, brands, architects and families who care
            how they are seen.
          </p>
        </header>

        {DAY.map((part) => (
          <PartOfDay key={part.light} part={part} member={team.find((member) => member.id === part.memberId)}>
            {part.light === "golden" ? <SunsetToday city={settings.city} location={settings.location} className="mt-5" /> : null}
          </PartOfDay>
        ))}

        {others.length ? (
          <ul className="shell relative z-20 grid gap-8 pb-28 font-sans sm:grid-cols-2 lg:grid-cols-4">
            {others.map((member) => (
              <li key={member.id}>
                <Person member={member} />
              </li>
            ))}
          </ul>
        ) : null}
      </WindowLight>

      <section id="kind-words" className="section-y scroll-mt-16 sm:scroll-mt-20" aria-labelledby="about-testimonials-title">
        <ScrollFocus className="shell">
          <h2 id="about-testimonials-title" data-sf-lines="" className="font-display text-display-lg">
            In their words
          </h2>
          <div className="mt-14 gap-x-[clamp(3rem,8vw,9rem)] sm:mt-20 md:columns-2">
            {testimonials.map((testimonial) => {
              const project = projects.find((p) => p.id === testimonial.projectId);
              return (
                <Quote
                  key={testimonial.id}
                  testimonial={testimonial}
                  project={project}
                  category={categories.find((c) => c.id === project?.categoryId)}
                />
              );
            })}
          </div>
        </ScrollFocus>
      </section>
    </>
  );
}

/** One part of the day: a print on the wall for the light to find, and what we believe about it. */
function PartOfDay({ part, member, children }: { part: (typeof DAY)[number]; member?: TeamMember; children?: React.ReactNode }) {
  const titleId = `day-${part.light}`;
  return (
    <section
      aria-labelledby={titleId}
      className="shell grid items-center gap-x-10 gap-y-10 py-[11svh] last-of-type:pb-[30svh] lg:grid-cols-12 lg:py-[13svh] max-lg:[@media(max-height:500px)]:grid-cols-[62svh_1fr]"
    >
      {member ? (
        <div
          data-light={part.light}
          className={cn("relative lg:w-full lg:max-w-[58svh] max-lg:[@media(max-height:500px)]:mx-0", part.print)}
        >
          <div data-cast-shadow="" aria-hidden="true" className="absolute inset-0 bg-black/70 blur-md" />
          <div className={cn("relative p-[clamp(0.5rem,0.9vw,0.9rem)]", part.light === "dark" ? "bg-[#0a0a0c]" : "bg-[#efe9dd]")}>
            <Photo image={member.portrait} sizes="(min-width: 1024px) 40vw, (min-width: 640px) 62vw, 80vw" label="minimal" />
          </div>
        </div>
      ) : (
        <div data-light={part.light} aria-hidden="true" className={cn("aspect-[4/5]", part.print)} />
      )}
      <div className={part.words}>
        <WallHeading as="h2" id={titleId} className="font-display text-display-lg text-balance">
          {part.title}
        </WallHeading>
        <div className="relative z-20 mt-6 max-w-[46ch] font-sans text-lg leading-relaxed text-pretty">
          <p>{part.text}</p>
          {children}
          {member ? <Person member={member} className="mt-10" /> : null}
        </div>
      </div>
    </section>
  );
}

function Person({ member, className }: { member: TeamMember; className?: string }) {
  return (
    <div className={cn("text-base", className)}>
      <h3 className="font-display text-2xl leading-snug">{member.role}</h3>
      <p className="mt-1">{member.name}</p>
      <p className="mt-2 max-w-[36ch]">{member.bio}</p>
    </div>
  );
}

/** What a client said, beside the shoot they said it about. */
function Quote({ testimonial, project, category }: { testimonial: Testimonial; project?: PortfolioProject; category?: Category }) {
  return (
    <figure data-sf-group="" className="mb-14 break-inside-avoid sm:mb-20">
      <blockquote data-sf-focus="" className="font-display text-[clamp(1.5rem,2.3vw,2.25rem)] leading-[1.22] text-pretty">
        <p>&ldquo;{testimonial.quote}&rdquo;</p>
      </blockquote>
      <figcaption
        data-sf-focus=""
        className="relative mt-6 flex items-center gap-5 font-sans text-sm leading-relaxed text-muted-foreground"
      >
        {project && category ? (
          <span className="relative block h-16 w-24 shrink-0 overflow-hidden">
            <Photo image={project.coverImage} sizes="96px" layout="fill" label="none" />
          </span>
        ) : null}
        <span>
          {testimonial.author}, {testimonial.context.charAt(0).toLowerCase() + testimonial.context.slice(1)}
          {project && category ? (
            <>
              <br />
              {/* The whole caption is the link's target. */}
              <Link href={`/portfolio/${category.slug}/${project.slug}`} className="text-foreground after:absolute after:inset-0">
                <span className="link-underline">{project.title}</span>
              </Link>
            </>
          ) : null}
        </span>
      </figcaption>
    </figure>
  );
}
