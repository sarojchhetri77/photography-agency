"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type ServiceFormValues, lines, serviceFormSchema } from "@/features/services/schema";
import { serviceService } from "@/features/services/service.service";
import { slugify } from "@/lib/format";
import type { Service } from "@/types/commerce";
import type { MediaAsset } from "@/types/media";
import { AdminField, SaveButton, SwitchRow } from "../admin-ui";
import { ImageField } from "../image-field";

interface ServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
  nextOrder: number;
  onSaved: (service: Service) => void;
}

export function ServiceDialog(props: ServiceDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open ? <ServiceForm key={props.service?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}

function ServiceForm({ service, nextOrder, onSaved, onOpenChange }: ServiceDialogProps) {
  const [image, setImage] = useState<MediaAsset | null>(service?.image ?? null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      name: service?.name ?? "",
      summary: service?.summary ?? "",
      description: service?.description ?? "",
      deliverablesText: service?.deliverables.join("\n") ?? "",
      startingPrice: service?.startingPrice ?? Number.NaN,
      active: service?.active ?? true,
    },
  });

  async function onSubmit({ deliverablesText, ...values }: ServiceFormValues) {
    const slug = service?.slug ?? slugify(values.name);
    const input = {
      ...values,
      deliverables: lines(deliverablesText),
      image: image ?? { id: `service_${slug}`, alt: values.name, width: 1600, height: 2000, tone: "stone" as const },
    };
    try {
      onSaved(service ? await serviceService.update(service, input) : await serviceService.create({ ...input, slug, order: nextOrder }));
      toast.success(service ? "Service updated" : "Service added", { description: "Saved in this browser tab only (demo mode)." });
      onOpenChange(false);
    } catch {
      toast.error("The service couldn't be saved. Try again.");
    }
  }

  return (
    <DialogContent className="flex max-h-[92svh] flex-col gap-0 p-0 sm:max-w-2xl" data-lenis-prevent>
      <DialogHeader className="border-b border-border p-5">
        <DialogTitle className="font-display text-2xl">{service ? `Edit ${service.name}` : "New service"}</DialogTitle>
        <DialogDescription>Shown on the services page of the agency site.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 sm:grid-cols-2">
          <AdminField label="Name" error={errors.name?.message}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("name")} />
            )}
          </AdminField>
          <AdminField label="Starting price (€)" error={errors.startingPrice?.message}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={0}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                {...register("startingPrice", { valueAsNumber: true })}
              />
            )}
          </AdminField>
          <AdminField label="Summary" error={errors.summary?.message} className="sm:col-span-2" hint="One sentence, up to 160 characters.">
            {({ id, describedBy, invalid }) => (
              <Textarea id={id} rows={2} aria-describedby={describedBy} aria-invalid={invalid} {...register("summary")} />
            )}
          </AdminField>
          <AdminField label="Description" error={errors.description?.message} className="sm:col-span-2">
            {({ id, describedBy, invalid }) => (
              <Textarea id={id} rows={4} aria-describedby={describedBy} aria-invalid={invalid} {...register("description")} />
            )}
          </AdminField>
          <AdminField
            label="What the client gets"
            error={errors.deliverablesText?.message}
            className="sm:col-span-2"
            hint="One item per line."
          >
            {({ id, describedBy, invalid }) => (
              <Textarea id={id} rows={4} aria-describedby={describedBy} aria-invalid={invalid} {...register("deliverablesText")} />
            )}
          </AdminField>
          <div className="sm:col-span-2">
            <ImageField label="Photograph" value={image} onChange={setImage} aspect="portrait" />
          </div>
          <Controller
            control={control}
            name="active"
            render={({ field }) => (
              <SwitchRow
                label="Show on the site"
                hint="Hidden services stay here, ready to bring back."
                checked={field.value}
                onChange={field.onChange}
                className="sm:col-span-2"
              />
            )}
          />
        </div>
        <DialogFooter className="m-0 rounded-none border-t border-border bg-muted/40 p-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <SaveButton pending={isSubmitting}>{service ? "Save changes" : "Add service"}</SaveButton>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
