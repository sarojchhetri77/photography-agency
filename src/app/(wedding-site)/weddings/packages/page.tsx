import type { Metadata } from "next";
import Link from "next/link";
import { PackageColumns } from "@/components/wedding-site/package-columns";
import { PageHead, Part, type } from "@/components/wedding-site/page-parts";
import { packageService } from "@/features/packages/package.service";
import { formatPrice } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Collections & pricing",
  description: "Wedding photography collections, films, albums and add-ons, with starting prices and what each includes.",
  path: "/weddings/packages",
  site: "wedding",
});

const STEPS = [
  { title: "Enquire", text: "Tell us your date, place and a little about you. We reply within two working days." },
  { title: "Meet", text: "A video call (or coffee, if you're nearby) to talk through the day and see if we click." },
  { title: "Reserve", text: "A signed agreement and a 30% retainer secure your date. The balance is due a month before." },
  { title: "Plan", text: "We help shape the timeline around the best light and send a questionnaire for family details." },
  { title: "Celebrate", text: "We arrive early, stay quiet and photograph the day as it happens." },
  { title: "Receive", text: "A sneak peek within 72 hours and your full gallery within six weeks." },
];

const FAQ = [
  {
    q: "Do you travel for weddings?",
    a: "Yes, most of our weddings are destination weddings. Travel within Europe is included in Heirloom; for other collections we quote travel at cost, with no markup.",
  },
  {
    q: "How many photographs will we receive?",
    a: "It depends on the day, but usually 80–100 photographs per hour of coverage, every one edited and graded by hand.",
  },
  {
    q: "Can we book a film without photography?",
    a: "Our films are made alongside photography by the same small crew, so we don't offer film on its own.",
  },
  {
    q: "Do you photograph elopements and small weddings?",
    a: "Very happily. The Intimate collection is designed for elopements and weddings of up to 40 guests.",
  },
  {
    q: "How far in advance should we book?",
    a: "Most couples book 12–18 months ahead. Spring and summer Saturdays go first, so get in touch early if your date is fixed.",
  },
];

export default async function PackagesPage() {
  const [packages, addOns] = await Promise.all([packageService.getAll(), packageService.getAddOns()]);
  const from = Math.min(...packages.map((pkg) => pkg.price));

  return (
    <>
      <PageHead
        note={`From ${formatPrice(from)}`}
        title="Three starting points, shaped around your day."
        lead={<p>Every wedding is different, so these are where we start. After we talk, we&rsquo;ll send a quote built around yours.</p>}
      />

      <Part id="collections-title" title="Collections" aside="Starting prices. Travel is quoted at cost." className="pt-0">
        <PackageColumns packages={packages} />
      </Part>

      <Part id="addons-title" title="Add to any collection">
        <dl className="border-t border-line">
          {addOns.map((addOn) => (
            <div key={addOn.id} className="grid gap-x-10 gap-y-1 border-b border-line py-6 sm:grid-cols-[1fr_auto]">
              <div>
                <dt className="font-sans text-xl font-light tracking-[-0.015em]">{addOn.name}</dt>
                <dd className="mt-1 max-w-[56ch] font-serif text-base text-muted-foreground">{addOn.description}</dd>
              </div>
              <dd className="font-sans text-sm text-muted-foreground tabular-nums sm:pt-1.5">
                From <span className="text-foreground">{formatPrice(addOn.price)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part id="steps-title" title="From hello to your gallery" aside="Six steps, usually over a year or so">
        <ol className="grid gap-x-10 gap-y-12 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <p aria-hidden="true" className="font-sans text-[2.5rem] leading-none font-light tracking-[-0.04em] tabular-nums">
                {index + 1}
              </p>
              <h3 className="mt-5 font-sans text-xl font-light tracking-[-0.015em]">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className={cn(type.body, "mt-2 text-base")}>{step.text}</p>
            </li>
          ))}
        </ol>
      </Part>

      <Part
        id="faq-title"
        title="Questions couples ask"
        aside={
          <>
            Something else?{" "}
            <Link href="/weddings/enquire" className="link-underline text-foreground">
              Ask us directly
            </Link>
          </>
        }
        className="pb-[clamp(5rem,10vw,8rem)]"
      >
        <div className="max-w-3xl border-t border-line">
          {FAQ.map((item) => (
            <details key={item.q} className="group/faq border-b border-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-sans text-lg leading-snug font-light tracking-[-0.01em] marker:hidden sm:text-xl [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="relative size-3.5 shrink-0 before:absolute before:top-1/2 before:left-0 before:h-px before:w-3.5 before:bg-current after:absolute after:top-0 after:left-1/2 after:h-3.5 after:w-px after:bg-current after:transition-transform after:duration-300 group-open/faq:after:scale-y-0"
                />
              </summary>
              <p className={cn(type.body, "max-w-[60ch] pb-6")}>{item.a}</p>
            </details>
          ))}
        </div>
      </Part>
    </>
  );
}
