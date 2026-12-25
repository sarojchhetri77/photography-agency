"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { packageService } from "@/features/packages/package.service";
import { formatPrice } from "@/lib/format";
import type { WeddingPackage } from "@/types/commerce";
import { useCollection } from "../admin-data-provider";
import { ConfirmDelete, EmptyState, PageHeader, Panel, StatusBadge } from "../admin-ui";
import { RowActions } from "../row-actions";
import { useOrder } from "../use-order";
import { PackageDialog } from "./package-dialog";

export function PackagesManager() {
  const { items, upsert, remove } = useCollection("packages");
  const { items: addOns } = useCollection("addOns");
  const [editing, setEditing] = useState<WeddingPackage | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<WeddingPackage | null>(null);
  const packages = items.toSorted((a, b) => a.order - b.order);
  const move = useOrder(packages, packageService.update, upsert);

  const openEditor = (pkg: WeddingPackage | null) => {
    setEditing(pkg);
    setDialogOpen(true);
  };

  async function toggle(pkg: WeddingPackage) {
    try {
      upsert(await packageService.update(pkg, { active: !pkg.active }));
      toast.success(pkg.active ? `${pkg.name} hidden from the site` : `${pkg.name} is on the site`);
    } catch {
      toast.error("That change couldn't be saved. Try again.");
    }
  }

  return (
    <>
      <PageHeader
        title="Wedding packages"
        description="The collections on the wedding site, in the order couples see them."
        actions={
          <Button onClick={() => openEditor(null)}>
            <Plus aria-hidden="true" /> New package
          </Button>
        }
      />
      <Panel>
        {packages.length === 0 ? (
          <EmptyState
            title="No packages yet"
            description="Add the first one and it appears on the collections page."
            action={<Button onClick={() => openEditor(null)}>New package</Button>}
          />
        ) : (
          <ol className="divide-y divide-border">
            {packages.map((pkg, i) => (
              <li key={pkg.id} className="flex items-start gap-4 p-4 sm:p-5">
                <div className="grid min-w-0 flex-1 gap-x-8 gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <button type="button" onClick={() => openEditor(pkg)} className="text-left font-display text-xl hover:underline">
                        {pkg.name}
                      </button>
                      {pkg.highlighted ? <span className="text-xs text-muted-foreground">Recommended</span> : null}
                      {pkg.active ? null : <StatusBadge status="hidden" />}
                    </div>
                    <p className="mt-1 text-sm tabular-nums">
                      {formatPrice(pkg.price)}
                      <span className="text-muted-foreground">
                        , {pkg.coverage}, {pkg.photographers} {pkg.photographers === 1 ? "photographer" : "photographers"}
                      </span>
                    </p>
                    <p className="mt-2 max-w-[48ch] text-sm text-muted-foreground">{pkg.tagline}</p>
                  </div>
                  <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground marker:text-border">
                    {pkg.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <RowActions
                  label={pkg.name}
                  actions={[
                    { label: "Edit details", onSelect: () => openEditor(pkg) },
                    ...(i > 0 ? [{ label: "Move up", onSelect: () => move(pkg, -1) }] : []),
                    ...(i < packages.length - 1 ? [{ label: "Move down", onSelect: () => move(pkg, 1) }] : []),
                    { label: pkg.active ? "Hide from the site" : "Show on the site", onSelect: () => toggle(pkg) },
                    { label: "Delete", onSelect: () => setDeleting(pkg), destructive: true, separatorBefore: true },
                  ]}
                />
              </li>
            ))}
          </ol>
        )}
      </Panel>

      {addOns.length ? (
        <section aria-labelledby="add-ons-title" className="mt-10">
          <h2 id="add-ons-title" className="font-display text-2xl">
            Add-ons
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Offered beside every package. These can only be viewed for now.</p>
          <Panel className="mt-4">
            <dl className="divide-y divide-border">
              {addOns.map((addOn) => (
                <div key={addOn.id} className="flex items-baseline justify-between gap-6 px-4 py-3 text-sm sm:px-5">
                  <dt>
                    {addOn.name}
                    <span className="block text-muted-foreground">{addOn.description}</span>
                  </dt>
                  <dd className="shrink-0 tabular-nums">{formatPrice(addOn.price)}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </section>
      ) : null}

      <PackageDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        pkg={editing}
        nextOrder={Math.max(0, ...packages.map((p) => p.order)) + 1}
        onSaved={upsert}
      />
      <ConfirmDelete
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? ""}?`}
        description="To take it off the site for a while, hide it instead. In this demo, refreshing restores the sample data."
        onConfirm={async () => {
          if (!deleting) return;
          await packageService.remove(deleting.id);
          remove(deleting.id);
          toast.success(`${deleting.name} deleted`);
        }}
      />
    </>
  );
}
