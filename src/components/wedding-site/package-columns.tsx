import Link from "next/link";
import { Stagger } from "@/components/animations/stagger";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { WeddingPackage } from "@/types/commerce";
import { type } from "./page-parts";

/**
 * The collections side by side, divided by hairlines rather than boxed into
 * cards, each read top to bottom in the same order: name, who it's for, price,
 * coverage, what's included, then the enquiry for that collection.
 */
export function PackageColumns({ packages }: { packages: WeddingPackage[] }) {
  return (
    <Stagger stagger={0.12} y={32}>
      <ul className="grid divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {packages.map((pkg) => (
          <li
            key={pkg.id}
            data-reveal=""
            className={cn("flex flex-col py-10 md:px-7 md:first:pl-0 lg:px-9", pkg.highlighted && "md:bg-[var(--sand)]/50 md:first:pl-7")}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-sans text-[1.75rem] leading-tight font-light tracking-[-0.025em]">{pkg.name}</h3>
              {pkg.highlighted ? <p className="font-sans text-[0.8125rem] text-muted-foreground">Most booked</p> : null}
            </div>
            <p className="mt-2 font-serif text-base leading-relaxed text-muted-foreground md:min-h-[3.25rem]">{pkg.tagline}</p>

            <p className="mt-8 font-sans text-sm text-muted-foreground">
              From{" "}
              <span className="text-[2rem] leading-none font-light tracking-[-0.03em] text-foreground tabular-nums">
                {formatPrice(pkg.price)}
              </span>
            </p>
            <p className="mt-2 font-sans text-sm text-muted-foreground">
              {pkg.coverage}, {pkg.photographers} {pkg.photographers === 1 ? "photographer" : "photographers"}
            </p>

            <ul className="mt-8 flex-1 space-y-3 border-t border-line pt-6 font-serif text-base">
              {pkg.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-current opacity-40" />
                  {item}
                </li>
              ))}
            </ul>

            <Link href="/weddings/enquire" className={cn(pkg.highlighted ? type.button : type.outline, "mt-10 justify-center")}>
              Enquire about {pkg.name}
            </Link>
          </li>
        ))}
      </ul>
    </Stagger>
  );
}
