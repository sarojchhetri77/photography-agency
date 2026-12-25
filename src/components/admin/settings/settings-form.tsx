"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, type FieldPath, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type SettingsFormValues, settingsFormSchema } from "@/features/settings/schema";
import { settingsService } from "@/features/settings/settings.service";
import type { SiteSettings } from "@/types/engagement";
import { useAdminSettings } from "../admin-data-provider";
import { AdminField, PageHeader, SaveButton, SwitchRow } from "../admin-ui";

function formValues(settings: SiteSettings): SettingsFormValues {
  // The studio's map position isn't edited here, so it stays out of the form.
  const { location, ...values } = settings;
  void location;
  return values;
}

export function SettingsForm() {
  const { settings, save } = useAdminSettings();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SettingsFormValues>({ resolver: zodResolver(settingsFormSchema), defaultValues: formValues(settings) });

  async function onSubmit(values: SettingsFormValues) {
    try {
      const saved = await settingsService.update({ ...settings, ...values });
      save(saved);
      reset(formValues(saved));
      toast.success("Settings saved", { description: "Saved in this browser tab only (demo mode)." });
    } catch {
      toast.error("The settings couldn't be saved. Try again.");
    }
  }

  const text = (
    name: FieldPath<SettingsFormValues>,
    label: string,
    props: React.ComponentProps<"input"> & { hint?: string; wide?: boolean } = {},
  ) => {
    const { hint, wide, ...input } = props;
    return (
      <AdminField label={label} hint={hint} error={errors[name]?.message} className={wide ? "sm:col-span-2" : undefined}>
        {({ id, describedBy, invalid }) => (
          <Input id={id} autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} {...input} {...register(name)} />
        )}
      </AdminField>
    );
  };

  return (
    <>
      <PageHeader title="Settings" description="Names, contact details and search text used across both sites." />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Section title="Names" note="How the studio introduces itself.">
          {text("agencyName", "Agency name")}
          {text("weddingName", "Wedding brand")}
          {text("tagline", "Tagline", { wide: true })}
        </Section>

        <Section title="Contact" note="Shown in the footers and on the contact page.">
          {text("contactEmail", "Email", { type: "email", inputMode: "email", spellCheck: false })}
          {text("phone", "Phone", { type: "tel", inputMode: "tel" })}
          {text("studioAddress", "Studio address")}
          {text("city", "City")}
          {text("instagramHandle", "Instagram name", { spellCheck: false })}
          {text("instagramUrl", "Instagram link", { type: "url", inputMode: "url", spellCheck: false })}
          {text("responseTime", "Reply time", { hint: "Completes the sentence “We reply…”", wide: true })}
        </Section>

        <Section title="Bookings" note="The wedding site's header shows whether you're taking dates.">
          <Controller
            control={control}
            name="acceptingBookings"
            render={({ field }) => (
              <SwitchRow
                label="Taking bookings"
                hint="Off shows “Waiting list open”."
                checked={field.value}
                onChange={field.onChange}
                className="self-end"
              />
            )}
          />
          <AdminField label="Booking year" error={errors.bookingYear?.message}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                aria-describedby={describedBy}
                aria-invalid={invalid}
                {...register("bookingYear", { valueAsNumber: true })}
              />
            )}
          </AdminField>
        </Section>

        <Section title="Search engines" note="The title and text people see in search results.">
          {text("seoTitle", "Default page title", { wide: true, hint: "Up to 70 characters." })}
          <AdminField
            label="Description"
            error={errors.seoDescription?.message}
            hint="Between 50 and 160 characters."
            className="sm:col-span-2"
          >
            {({ id, describedBy, invalid }) => (
              <Textarea id={id} rows={3} aria-describedby={describedBy} aria-invalid={invalid} {...register("seoDescription")} />
            )}
          </AdminField>
        </Section>

        <div className="sticky bottom-0 -mx-4 flex items-center gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur sm:mx-0 sm:px-0">
          <SaveButton pending={isSubmitting}>Save settings</SaveButton>
          <Button type="button" variant="ghost" disabled={!isDirty || isSubmitting} onClick={() => reset()}>
            Undo changes
          </Button>
          <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
            {isDirty ? "Unsaved changes" : ""}
          </p>
        </div>
      </form>
    </>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-x-10 gap-y-5 border-t border-border py-8 lg:grid-cols-[14rem_minmax(0,44rem)]">
      <legend className="sr-only">{title}</legend>
      <div>
        <p aria-hidden="true" className="font-display text-xl">
          {title}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{note}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
