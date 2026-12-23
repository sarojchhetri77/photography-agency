import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrollFocus } from "@/components/animations/scroll-focus";
import { formatPrice } from "@/lib/format";
import type { Service } from "@/types/commerce";

/**
 * Services as a numbered index beside a sticky heading. Scrolling draws each
 * row's hairline in from the left while its number, name and price pull into
 * focus (the shared scroll language in lib/scroll-focus.ts).
 */
export function ServicesList({ services, heading = "Services" }: { services: Service[]; heading?: string }) {
  return (
    <section className="section-y-sm border-t border-line" aria-labelledby="services-title">
      <ScrollFocus className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="services-title" data-sf-lines="" className="font-display text-display-md">
              {heading}
            </h2>
            <p data-sf-item="" className="mt-6 max-w-xs font-sans text-sm leading-relaxed text-muted-foreground">
              Every commission starts with a call and a written treatment. Prices are starting points; the treatment fixes
              the rest.
            </p>
            <Link data-sf-item="" href="/services" className="link-underline mt-8 inline-block font-sans text-sm text-brand">
              All services
            </Link>
          </div>
        </div>

        <ol className="font-sans lg:col-span-8">
          {services.map((service, index) => (
            <li key={service.id} data-sf-row="" className="relative">
              <span data-sf-rule="" aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line" />
              <Link
                href={`/services#${service.slug}`}
                className="group/svc grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-3 py-7 sm:grid-cols-[3rem_1fr_auto] sm:items-baseline sm:gap-x-8 sm:py-9"
              >
                <span data-sf-focus="" className="text-xs text-muted-foreground tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div data-sf-focus="" className="transition-transform duration-500 ease-cinema group-hover/svc:translate-x-2">
                  <h3 className="font-display text-display-sm transition-colors group-hover/svc:text-brand">{service.name}</h3>
                  <p className="mt-2 max-w-lg text-muted-foreground">{service.summary}</p>
                </div>
                <p data-sf-focus="" className="col-start-2 flex items-center gap-2 text-sm text-muted-foreground tabular-nums sm:col-start-3">
                  From <span className="text-foreground">{formatPrice(service.startingPrice)}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-300 group-hover/svc:translate-x-0 group-hover/svc:opacity-100"
                  />
                </p>
              </Link>
            </li>
          ))}
        </ol>
        <span data-sf-rule="" aria-hidden="true" className="-mt-12 block h-px bg-line lg:col-span-8 lg:col-start-5 lg:-mt-10" />
      </ScrollFocus>
    </section>
  );
}
