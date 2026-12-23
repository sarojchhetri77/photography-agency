import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Service } from "@/types/commerce";

export function ServicesList({ services, heading = "Services" }: { services: Service[]; heading?: string }) {
  return (
    <section className="section-y-sm" aria-labelledby="services-title">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="services-title" className="font-display text-display-md lg:sticky lg:top-28">
            {heading}
          </h2>
        </div>
        <ul className="font-sans lg:col-span-8">
          {services.map((service) => (
            <li key={service.id} className="border-t border-line last:border-b">
              <Link
                href={`/services#${service.slug}`}
                className="group/svc grid gap-3 py-7 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-10 sm:py-9"
              >
                <div>
                  <h3 className="font-display text-display-sm transition-colors group-hover/svc:text-brand">{service.name}</h3>
                  <p className="mt-2 max-w-lg text-muted-foreground">{service.summary}</p>
                </div>
                <p className="text-sm tabular-nums text-muted-foreground">
                  From <span className="text-foreground">{formatPrice(service.startingPrice)}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
