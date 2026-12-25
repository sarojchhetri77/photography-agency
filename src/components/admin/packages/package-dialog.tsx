"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { packageService } from "@/features/packages/package.service";
import { type PackageFormValues, packageFormSchema } from "@/features/packages/schema";
import { lines } from "@/features/services/schema";
import type { WeddingPackage } from "@/types/commerce";
import { AdminField, SaveButton, SwitchRow } from "../admin-ui";

interface PackageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pkg: WeddingPackage | null;
  nextOrder: number;
  onSaved: (pkg: WeddingPackage) => void;
}

export function PackageDialog(props: PackageDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open ? <PackageForm key={props.pkg?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}

function PackageForm({ pkg, nextOrder, onSaved, onOpenChange }: PackageDialogProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: {
      name: pkg?.name ?? "",
      tagline: pkg?.tagline ?? "",
      price: pkg?.price ?? Number.NaN,
      coverage: pkg?.coverage ?? "",
      photographers: pkg?.photographers ?? 1,
      includesText: pkg?.includes.join("\n") ?? "",
      highlighted: pkg?.highlighted ?? false,
      active: pkg?.active ?? true,
    },
  });

  async function onSubmit({ includesText, ...values }: PackageFormValues) {
    const input = { ...values, includes: lines(includesText) };
    try {
      onSaved(pkg ? await packageService.update(pkg, input) : await packageService.create({ ...input, order: nextOrder }));
      toast.success(pkg ? "Package updated" : "Package added", { description: "Saved in this browser tab only (demo mode)." });
      onOpenChange(false);
    } catch {
      toast.error("The package couldn't be saved. Try again.");
    }
  }

  return (
    <DialogContent className="flex max-h-[92svh] flex-col gap-0 p-0 sm:max-w-2xl" data-lenis-prevent>
      <DialogHeader className="border-b border-border p-5">
        <DialogTitle className="font-display text-2xl">{pkg ? `Edit ${pkg.name}` : "New package"}</DialogTitle>
        <DialogDescription>Shown on the collections page of the wedding site.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 sm:grid-cols-2">
          <AdminField label="Name" error={errors.name?.message}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("name")} />
            )}
          </AdminField>
          <AdminField label="Price (€)" error={errors.price?.message}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={0}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                {...register("price", { valueAsNumber: true })}
              />
            )}
          </AdminField>
          <AdminField label="Coverage" error={errors.coverage?.message} hint="For example 8 hours, or Two days.">
            {({ id, describedBy, invalid }) => (
              <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("coverage")} />
            )}
          </AdminField>
          <AdminField label="Photographers" error={errors.photographers?.message}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={1}
                max={6}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                {...register("photographers", { valueAsNumber: true })}
              />
            )}
          </AdminField>
          <AdminField label="Tagline" error={errors.tagline?.message} className="sm:col-span-2" hint="One sentence, up to 160 characters.">
            {({ id, describedBy, invalid }) => (
              <Textarea id={id} rows={2} aria-describedby={describedBy} aria-invalid={invalid} {...register("tagline")} />
            )}
          </AdminField>
          <AdminField label="What's included" error={errors.includesText?.message} className="sm:col-span-2" hint="One item per line.">
            {({ id, describedBy, invalid }) => (
              <Textarea id={id} rows={6} aria-describedby={describedBy} aria-invalid={invalid} {...register("includesText")} />
            )}
          </AdminField>
          <Controller
            control={control}
            name="highlighted"
            render={({ field }) => <SwitchRow label="Recommend this one" checked={field.value} onChange={field.onChange} />}
          />
          <Controller
            control={control}
            name="active"
            render={({ field }) => <SwitchRow label="Show on the site" checked={field.value} onChange={field.onChange} />}
          />
        </div>
        <DialogFooter className="m-0 rounded-none border-t border-border bg-muted/40 p-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <SaveButton pending={isSubmitting}>{pkg ? "Save changes" : "Add package"}</SaveButton>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
