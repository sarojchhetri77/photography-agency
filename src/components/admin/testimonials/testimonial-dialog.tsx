"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { type TestimonialFormValues, testimonialFormSchema } from "@/features/testimonials/schema";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import type { Testimonial } from "@/types/engagement";
import { AdminField, SaveButton, SwitchRow } from "../admin-ui";

interface TestimonialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  testimonial: Testimonial | null;
  onSaved: (testimonial: Testimonial) => void;
}

export function TestimonialDialog(props: TestimonialDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open ? <TestimonialForm key={props.testimonial?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}

function TestimonialForm({ testimonial, onSaved, onOpenChange }: TestimonialDialogProps) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialFormSchema),
    defaultValues: {
      quote: testimonial?.quote ?? "",
      author: testimonial?.author ?? "",
      context: testimonial?.context ?? "",
      scope: testimonial?.scope ?? "agency",
      published: testimonial?.published ?? false,
    },
  });

  async function onSubmit(values: TestimonialFormValues) {
    try {
      onSaved(testimonial ? await testimonialService.update(testimonial, values) : await testimonialService.create(values));
      toast.success(testimonial ? "Quote updated" : "Quote added", { description: "Saved in this browser tab only (demo mode)." });
      onOpenChange(false);
    } catch {
      toast.error("The quote couldn't be saved. Try again.");
    }
  }

  return (
    <DialogContent className="flex max-h-[92svh] flex-col gap-0 p-0 sm:max-w-xl" data-lenis-prevent>
      <DialogHeader className="border-b border-border p-5">
        <DialogTitle className="font-display text-2xl">{testimonial ? "Edit quote" : "New quote"}</DialogTitle>
        <DialogDescription>Use the person&rsquo;s own words, and publish only with their permission.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 sm:grid-cols-2">
          <AdminField
            label="Quote"
            error={errors.quote?.message}
            className="sm:col-span-2"
            hint="Without quotation marks: the site adds them."
          >
            {({ id, describedBy, invalid }) => (
              <Textarea id={id} rows={5} aria-describedby={describedBy} aria-invalid={invalid} {...register("quote")} />
            )}
          </AdminField>
          <AdminField label="Who said it" error={errors.author?.message}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("author")} />
            )}
          </AdminField>
          <AdminField label="Context" error={errors.context?.message} hint="For example Married in Sintra.">
            {({ id, describedBy, invalid }) => (
              <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("context")} />
            )}
          </AdminField>
          <AdminField label="Shown on">
            {({ id }) => (
              <Controller
                control={control}
                name="scope"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={id} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="agency">Saki Creatives</SelectItem>
                      <SelectItem value="wedding">Saki Weddings</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            )}
          </AdminField>
          <Controller
            control={control}
            name="published"
            render={({ field }) => <SwitchRow label="Published" checked={field.value} onChange={field.onChange} className="self-end" />}
          />
        </div>
        <DialogFooter className="m-0 rounded-none border-t border-border bg-muted/40 p-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <SaveButton pending={isSubmitting}>{testimonial ? "Save changes" : "Add quote"}</SaveButton>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
