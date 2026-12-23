import type { Metadata } from "next";
import Link from "next/link";
import { PackageColumns, WeddingCta } from "@/components/wedding-site/home/wedding-sections";
import { WeddingPageIntro } from "@/components/wedding-site/wedding-intro";
import { packageService } from "@/features/packages/package.service";
import { settingsService } from "@/features/settings/settings.service";
import { formatPrice } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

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
  const [packages, addOns, settings] = await Promise.all([
    packageService.getAll(),
    packageService.getAddOns(),
    settingsService.get(),
  ]);

  return (
    <>
      <WeddingPageIntro
        title="Collections"
        lead={
          <p>
            Three starting points for your day. Every wedding is different, so after we talk we&rsquo;ll send a quote
            shaped around yours.
          </p>
        }
      />

      <div className="shell">
        <PackageColumns packages={packages} detailed />
      </div>

      <section className="shell section-y-sm" aria-labelledby="addons-title">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="addons-title" className="font-display text-display-md italic font-light">
              Add to any collection
            </h2>
          </div>
          <dl className="lg:col-span-7 lg:col-start-6">
            {addOns.map((addOn) => (
              <div key={addOn.id} className="grid gap-2 border-t border-line py-6 last:border-b sm:grid-cols-[1fr_auto] sm:gap-10">
                <div>
                  <dt className="font-display text-2xl italic">{addOn.name}</dt>
                  <dd className="mt-1 text-muted-foreground">{addOn.description}</dd>
                </div>
                <dd className="font-sans text-sm text-muted-foreground tabular-nums sm:pt-2">
                  From <span className="text-foreground">{formatPrice(addOn.price)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-y-sm bg-[var(--sand)]/60" aria-labelledby="steps-title">
        <div className="shell">
          <h2 id="steps-title" className="text-center font-display text-display-md italic font-light">
            From hello to your gallery
          </h2>
          <ol className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t border-[var(--champagne-deep)]/50 pt-6">
                <p className="font-display text-3xl italic text-[var(--umber)]" aria-hidden="true">
                  {index + 1}
                </p>
                <h3 className="mt-3 font-display text-2xl">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell section-y-sm" aria-labelledby="faq-title">
        <div className="mx-auto max-w-3xl">
          <h2 id="faq-title" className="text-center font-display text-display-md italic font-light">
            Questions couples ask
          </h2>
          <div className="mt-14 border-t border-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group/faq border-b border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl marker:hidden sm:text-2xl [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="relative size-4 shrink-0 before:absolute before:top-1/2 before:left-0 before:h-px before:w-4 before:bg-current after:absolute after:top-0 after:left-1/2 after:h-4 after:w-px after:bg-current after:transition-transform after:duration-300 group-open/faq:after:scale-y-0"
                  />
                </summary>
                <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center font-sans text-sm text-muted-foreground">
            Something else?{" "}
            <Link href="/weddings/enquire" className="link-underline text-[var(--umber)]">
              Ask us directly
            </Link>
          </p>
        </div>
      </section>

      <WeddingCta year={settings.bookingYear} accepting={settings.acceptingBookings} />
    </>
  );
}
