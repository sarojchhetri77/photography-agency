import Link from "next/link";
import { SplitReveal } from "@/components/animations/split-reveal";
import { Stagger } from "@/components/animations/stagger";
import { formatPrice } from "@/lib/format";
import type { Service } from "@/types/commerce";

export function ServicesList({
  services,
  heading = "Services",
}: {
  services: Service[];
  heading?: string;
}) {
  return (
    <section className="section-y-sm" aria-labelledby="services-title">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SplitReveal className="lg:sticky lg:top-28">
            <h2 id="services-title" className="font-display text-display-md">
              {heading}
            </h2>
          </SplitReveal>
        </div>
        <Stagger className="lg:col-span-8">
          <ul className="font-sans">
            {services.map((service) => (
              <li key={service.id} className="relative">
                <span
                  data-line=""
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-line"
                />
                <Link
                  href={`/services#${service.slug}`}
                  data-reveal=""
                  className="group/svc grid gap-3 py-7 transition-transform duration-500 ease-cinema hover:translate-x-2 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-10 sm:py-9"
                >
                  <div>
                    <h3 className="font-display text-display-sm transition-colors group-hover/svc:text-brand">
                      {service.name}
                    </h3>
                    <p className="mt-2 max-w-lg text-muted-foreground">
                      {service.summary}
                    </p>
                  </div>
                  <p className="text-sm tabular-nums text-muted-foreground">
                    From{" "}
                    <span className="text-foreground">
                      {formatPrice(service.startingPrice)}
                    </span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <span
            data-line=""
            aria-hidden="true"
            className="block h-px bg-line"
          />
        </Stagger>
      </div>
    </section>
  );
}
