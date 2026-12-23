"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { paragraphs } from "@/features/portfolio/schema";
import { weddingService } from "@/features/weddings/wedding.service";
import { type WeddingFormValues, weddingFormSchema } from "@/features/weddings/schema";
import { slugify } from "@/lib/format";
import type { MediaAsset } from "@/types/media";
import type { Wedding } from "@/types/wedding";
import { AdminField, SaveButton } from "../admin-ui";
import { ImageField } from "../image-field";

interface WeddingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wedding: Wedding | null;
  existingSlugs: string[];
  onSaved: (wedding: Wedding) => void;
}

export function WeddingDialog(props: WeddingDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open ? <WeddingForm key={props.wedding?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}

function WeddingForm({ wedding, existingSlugs, onSaved, onOpenChange }: WeddingDialogProps) {
  const [cover, setCover] = useState<MediaAsset | null>(wedding?.coverImage ?? null);
  const [slugTouched, setSlugTouched] = useState(Boolean(wedding));

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WeddingFormValues>({
    resolver: zodResolver(weddingFormSchema),
    defaultValues: {
      partnerOne: wedding?.partnerOne ?? "",
      partnerTwo: wedding?.partnerTwo ?? "",
      slug: wedding?.slug ?? "",
      location: wedding?.location ?? "",
      venue: wedding?.venue ?? "",
      date: wedding?.date ?? "",
      summary: wedding?.summary ?? "",
      descriptionText: wedding?.description.join("\n\n") ?? "",
      quote: wedding?.quote ?? "",
      featured: wedding?.featured ?? false,
      status: wedding?.status ?? "draft",
    },
  });

  function syncSlug() {
    if (slugTouched) return;
    const { partnerOne, partnerTwo } = getValues();
    setValue("slug", slugify([partnerOne, partnerTwo].filter(Boolean).join(" and ")));
  }

  async function onSubmit(values: WeddingFormValues) {
    if (existingSlugs.includes(values.slug) && values.slug !== wedding?.slug) {
      setError("slug", { message: "Another story already uses this slug. Choose a different one." });
      return;
    }
    const coverImage: MediaAsset = cover ?? {
      id: `cover_${values.slug}`,
      alt: `${values.partnerOne} and ${values.partnerTwo}`,
      width: 2400,
      height: 1350,
      tone: "gold",
    };
    const input = {
      partnerOne: values.partnerOne,
      partnerTwo: values.partnerTwo,
      slug: values.slug,
      location: values.location,
      venue: values.venue,
      date: values.date,
      summary: values.summary,
      description: paragraphs(values.descriptionText),
      quote: values.quote || undefined,
      featured: values.featured,
      status: values.status,
      coverImage,
    };
    try {
      const saved = wedding
        ? await weddingService.update(wedding, input)
        : await weddingService.create({ ...input, gallery: [], chapters: [] });
      onSaved(saved);
      toast.success(wedding ? "Story updated" : "Story created", { description: "Saved in this browser tab only (demo mode)." });
      onOpenChange(false);
    } catch {
      toast.error("The story couldn't be saved. Try again.");
    }
  }

  const p1 = register("partnerOne", { onChange: syncSlug });
  const p2 = register("partnerTwo", { onChange: syncSlug });

  return (
    <DialogContent className="flex max-h-[92svh] flex-col gap-0 p-0 sm:max-w-2xl" data-lenis-prevent>
      <DialogHeader className="border-b border-border p-5">
        <DialogTitle className="font-display text-2xl">
          {wedding ? `Edit ${wedding.partnerOne} & ${wedding.partnerTwo}` : "New wedding story"}
        </DialogTitle>
        <DialogDescription>Only publish a couple&rsquo;s story with their permission.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 sm:grid-cols-2">
          <AdminField label="Partner one" error={errors.partnerOne?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...p1} />}
          </AdminField>
          <AdminField label="Partner two" error={errors.partnerTwo?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...p2} />}
          </AdminField>
          <AdminField label="URL slug" error={errors.slug?.message} hint="Generated from the names until you edit it.">
            {({ id, describedBy, invalid }) => (
              <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} spellCheck={false} autoComplete="off" {...register("slug", { onChange: () => setSlugTouched(true) })} />
            )}
          </AdminField>
          <AdminField label="Wedding date" error={errors.date?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} type="date" aria-describedby={describedBy} aria-invalid={invalid} {...register("date")} />}
          </AdminField>
          <AdminField label="Venue" error={errors.venue?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("venue")} />}
          </AdminField>
          <AdminField label="Location" error={errors.location?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("location")} />}
          </AdminField>
          <AdminField label="Summary" error={errors.summary?.message} className="sm:col-span-2">
            {({ id, describedBy, invalid }) => <Textarea id={id} rows={2} aria-describedby={describedBy} aria-invalid={invalid} {...register("summary")} />}
          </AdminField>
          <AdminField label="Story (optional)" error={errors.descriptionText?.message} className="sm:col-span-2" hint="Leave a blank line between paragraphs.">
            {({ id, describedBy, invalid }) => <Textarea id={id} rows={4} aria-describedby={describedBy} aria-invalid={invalid} {...register("descriptionText")} />}
          </AdminField>
          <AdminField label="Couple's quote (optional)" error={errors.quote?.message} className="sm:col-span-2">
            {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("quote")} />}
          </AdminField>
          <div className="sm:col-span-2">
            <ImageField label="Cover image" value={cover} onChange={setCover} />
          </div>
          <AdminField label="Status">
            {({ id }) => (
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={id} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft (hidden from the site)</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            )}
          </AdminField>
          <Controller
            control={control}
            name="featured"
            render={({ field }) => (
              <label className="flex items-center justify-between gap-4 self-end rounded-md border border-border px-3 py-2.5 text-sm">
                <span>
                  Feature on the wedding homepage
                  <span className="block text-xs text-muted-foreground">Shown in “Recent love stories”.</span>
                </span>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </label>
            )}
          />
        </div>
        <DialogFooter className="m-0 rounded-none border-t border-border bg-muted/40 p-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <SaveButton pending={isSubmitting}>{wedding ? "Save changes" : "Create story"}</SaveButton>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
