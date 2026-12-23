"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Field, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/shared/forms/fields";
import { siteConfig } from "@/config/site";
import { enquiryService } from "@/features/enquiries/enquiry.service";
import { type GeneralEnquiryInput, PHOTOGRAPHY_SERVICES, generalEnquirySchema } from "@/features/enquiries/schema";

const defaults: GeneralEnquiryInput = {
  name: "",
  email: "",
  phone: "",
  service: "",
  eventDate: "",
  location: "",
  message: "",
};

export function ContactForm({ initialService }: { initialService?: string }) {
  const [submitted, setSubmitted] = useState<{ name: string } | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GeneralEnquiryInput>({
    resolver: zodResolver(generalEnquirySchema),
    defaultValues: {
      ...defaults,
      service: initialService && PHOTOGRAPHY_SERVICES.includes(initialService as never) ? initialService : "",
    },
    mode: "onTouched",
  });

  // Move focus to the confirmation so screen readers announce it.
  useEffect(() => {
    if (submitted) resultRef.current?.focus();
  }, [submitted]);

  async function onSubmit(values: GeneralEnquiryInput) {
    setRequestError(null);
    try {
      await enquiryService.create({ kind: "general", data: values });
      setSubmitted({ name: values.name.split(" ")[0] ?? values.name });
      reset(defaults);
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "Something went wrong. Try again in a moment.");
    }
  }

  if (submitted) {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="border-t border-line pt-10 outline-none">
        <h2 className="font-display text-display-sm">Thank you, {submitted.name}.</h2>
        {siteConfig.demoMode ? (
          <div className="mt-6 max-w-lg space-y-4 font-sans text-muted-foreground">
            <p>
              Your enquiry passed validation. This is a preview build without a backend, so{" "}
              <strong className="font-medium text-foreground">nothing was sent and no email will arrive</strong>.
            </p>
            <p>
              A copy was kept in this browser only, so you can see how it lands in the{" "}
              <Link href="/admin/enquiries" className="link-underline text-foreground">
                demo admin inbox
              </Link>
              .
            </p>
          </div>
        ) : (
          <p className="mt-6 max-w-lg font-sans text-muted-foreground">We&rsquo;ll reply within two working days.</p>
        )}
        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="link-underline mt-10 font-sans text-sm text-brand"
        >
          Write another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-x-10 gap-y-9 sm:grid-cols-2" aria-label="Project enquiry">
      <Field label="Your name" error={errors.name?.message}>
        {({ id, describedBy, invalid }) => (
          <TextInput id={id} autoComplete="name" placeholder="Ana Costa…" aria-describedby={describedBy} aria-invalid={invalid} {...register("name")} />
        )}
      </Field>
      <Field label="Email" error={errors.email?.message}>
        {({ id, describedBy, invalid }) => (
          <TextInput
            id={id}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="ana@studio.com…"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            {...register("email")}
          />
        )}
      </Field>
      <Field label="Phone" optional error={errors.phone?.message}>
        {({ id, describedBy, invalid }) => (
          <TextInput id={id} type="tel" inputMode="tel" autoComplete="tel" placeholder="+351 912 345 678…" aria-describedby={describedBy} aria-invalid={invalid} {...register("phone")} />
        )}
      </Field>
      <Field label="Type of photography" error={errors.service?.message}>
        {({ id, describedBy, invalid }) => (
          <SelectInput id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("service")}>
            <option value="">Choose one</option>
            {PHOTOGRAPHY_SERVICES.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </SelectInput>
        )}
      </Field>
      <Field label="Shoot or event date" optional hint="An approximate date is fine." error={errors.eventDate?.message}>
        {({ id, describedBy, invalid }) => (
          <TextInput id={id} type="date" aria-describedby={describedBy} aria-invalid={invalid} {...register("eventDate")} />
        )}
      </Field>
      <Field label="Location" optional error={errors.location?.message}>
        {({ id, describedBy, invalid }) => (
          <TextInput id={id} autoComplete="off" placeholder="Lisbon, or on location…" aria-describedby={describedBy} aria-invalid={invalid} {...register("location")} />
        )}
      </Field>
      <Field label="Tell us about the project" error={errors.message?.message} className="sm:col-span-2">
        {({ id, describedBy, invalid }) => (
          <TextArea
            id={id}
            rows={6}
            placeholder="What you're making, who it's for, and anything we should know…"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            {...register("message")}
          />
        )}
      </Field>

      <div className="flex flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <SubmitButton pending={isSubmitting} pendingLabel="Sending enquiry…">
          Send enquiry
        </SubmitButton>
        {siteConfig.demoMode ? (
          <p className="max-w-sm font-sans text-xs text-muted-foreground">
            Preview build: submissions are simulated and not sent. Include &ldquo;#fail&rdquo; in your message to preview
            the error state.
          </p>
        ) : null}
      </div>

      {requestError ? (
        <div role="alert" className="border-l-2 border-destructive pl-4 font-sans text-sm sm:col-span-2">
          <p className="text-foreground">{requestError}</p>
          <p className="mt-1 text-muted-foreground">Your answers are still here. Submit again when you&rsquo;re ready.</p>
        </div>
      ) : null}
    </form>
  );
}
