"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { serviceService } from "@/features/services/service.service";
import { formatPrice } from "@/lib/format";
import type { Service } from "@/types/commerce";
import { useCollection } from "../admin-data-provider";
import { ConfirmDelete, EmptyState, PageHeader, Panel, StatusBadge } from "../admin-ui";
import { RowActions } from "../row-actions";
import { useOrder } from "../use-order";
import { ServiceDialog } from "./service-dialog";

export function ServicesManager() {
  const { items, upsert, remove } = useCollection("services");
  const [editing, setEditing] = useState<Service | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Service | null>(null);
  const services = items.toSorted((a, b) => a.order - b.order);
  const move = useOrder(services, serviceService.update, upsert);

  const openEditor = (service: Service | null) => {
    setEditing(service);
    setDialogOpen(true);
  };

  async function toggle(service: Service) {
    try {
      upsert(await serviceService.update(service, { active: !service.active }));
      toast.success(service.active ? `${service.name} hidden from the site` : `${service.name} is on the site`);
    } catch {
      toast.error("That change couldn't be saved. Try again.");
    }
  }

  return (
    <>
      <PageHeader
        title="Services"
        description="What the studio offers, in the order the services page shows it."
        actions={
          <Button onClick={() => openEditor(null)}>
            <Plus aria-hidden="true" /> New service
          </Button>
        }
      />
      <Panel>
        {services.length === 0 ? (
          <EmptyState
            title="No services yet"
            description="Add the first one and it appears on the services page."
            action={<Button onClick={() => openEditor(null)}>New service</Button>}
          />
        ) : (
          <ol className="divide-y divide-border">
            {services.map((service, i) => (
              <li key={service.id} className="flex items-start gap-4 p-4 sm:items-center">
                <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded sm:w-16">
                  <Photo image={service.image} sizes="64px" layout="fill" label="none" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <button type="button" onClick={() => openEditor(service)} className="text-left font-display text-xl hover:underline">
                      {service.name}
                    </button>
                    {service.active ? null : <StatusBadge status="hidden" />}
                  </div>
                  <p className="mt-1 line-clamp-2 max-w-[62ch] text-sm text-muted-foreground">{service.summary}</p>
                  <p className="mt-1 text-sm tabular-nums sm:hidden">From {formatPrice(service.startingPrice)}</p>
                </div>
                <p className="hidden shrink-0 text-sm tabular-nums sm:block">From {formatPrice(service.startingPrice)}</p>
                <RowActions
                  label={service.name}
                  actions={[
                    { label: "Edit details", onSelect: () => openEditor(service) },
                    ...(i > 0 ? [{ label: "Move up", onSelect: () => move(service, -1) }] : []),
                    ...(i < services.length - 1 ? [{ label: "Move down", onSelect: () => move(service, 1) }] : []),
                    { label: service.active ? "Hide from the site" : "Show on the site", onSelect: () => toggle(service) },
                    { label: "Delete", onSelect: () => setDeleting(service), destructive: true, separatorBefore: true },
                  ]}
                />
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <ServiceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        service={editing}
        nextOrder={Math.max(0, ...services.map((s) => s.order)) + 1}
        onSaved={upsert}
      />
      <ConfirmDelete
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? ""}?`}
        description="To take it off the site for a while, hide it instead. In this demo, refreshing restores the sample data."
        onConfirm={async () => {
          if (!deleting) return;
          await serviceService.remove(deleting.id);
          remove(deleting.id);
          toast.success(`${deleting.name} deleted`);
        }}
      />
    </>
  );
}
