"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { Field, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/shared/forms/fields";
import { siteConfig } from "@/config/site";
import { enquiryService } from "@/features/enquiries/enquiry.service";
import { BUDGET_RANGES, WEDDING_SERVICES, type WeddingEnquiryInput, weddingEnquirySchema } from "@/features/enquiries/schema";

type FormValues = Omit<WeddingEnquiryInput, "budget"> & { budget: WeddingEnquiryInput["budget"] | "" };

const defaults: FormValues = {
  name: "",
  partnerName: "",
  email: "",
  phone: "",
  weddingDate: "",
  venue: "",
  location: "",
  guestCount: Number.NaN,
  services: ["Wedding photography"],
  budget: "",
  message: "",
};

export function WeddingEnquiryForm() {
  const [submitted, setSubmitted] = useState<{ names: string } | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues, unknown, WeddingEnquiryInput>({
    // The form allows an empty budget before validation; the schema output is the strict type.
    resolver: zodResolver(weddingEnquirySchema) as unknown as Resolver<FormValues, unknown, WeddingEnquiryInput>,
    defaultValues: defaults,
    mode: "onTouched",
  });

  useEffect(() => {
    if (submitted) resultRef.current?.focus();
  }, [submitted]);

  async function onSubmit(values: WeddingEnquiryInput) {
    setRequestError(null);
    try {
      await enquiryService.create({ kind: "wedding", data: values });
      setSubmitted({ names: `${values.name.split(" ")[0]} & ${values.partnerName.split(" ")[0]}` });
      reset(defaults);
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "Something went wrong. Try again in a moment.");
    }
  }

  if (submitted) {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="max-w-2xl border-y border-line py-14 outline-none">
        <h2 className="font-sans text-[clamp(2rem,3.6vw,3rem)] leading-[1.05] font-light tracking-[-0.03em]">
          Thank you, {submitted.names}.
        </h2>
        {siteConfig.demoMode ? (
          <div className="mt-6 max-w-lg space-y-4 font-serif text-lg text-muted-foreground">
            <p>
              Your enquiry is complete and valid. This preview build has no backend, so{" "}
              <strong className="font-medium text-foreground">nothing was sent and no email will arrive</strong>.
            </p>
            <p className="font-sans text-sm">
              A copy is kept in this browser only, so you can see it in the{" "}
              <Link href="/admin/enquiries" className="link-underline text-foreground">
                demo admin inbox
              </Link>
              .
            </p>
          </div>
        ) : (
          <p className="mt-6 font-serif text-lg text-muted-foreground">We&rsquo;ll be in touch within two working days.</p>
        )}
        <button type="button" onClick={() => setSubmitted(null)} className="link-underline mt-10 font-sans text-sm">
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Wedding enquiry" className="max-w-3xl">
      <fieldset className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
        <legend className="mb-8 font-sans text-xl font-light tracking-[-0.015em]">The two of you</legend>
        <Field label="Your name" error={errors.name?.message}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              id={id}
              autoComplete="name"
              placeholder="Isabel Costa…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("name")}
            />
          )}
        </Field>
        <Field label="Your partner's name" error={errors.partnerName?.message}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              id={id}
              autoComplete="off"
              placeholder="Rui Mendes…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("partnerName")}
            />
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
              placeholder="isabel@example.com…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("email")}
            />
          )}
        </Field>
        <Field label="Phone" optional error={errors.phone?.message}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              id={id}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+351 912 345 678…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("phone")}
            />
          )}
        </Field>
      </fieldset>

      <fieldset className="mt-16 grid gap-x-10 gap-y-9 sm:grid-cols-2">
        <legend className="mb-8 font-sans text-xl font-light tracking-[-0.015em]">The day</legend>
        <Field label="Wedding date" hint="Not fixed yet? Choose your best guess." error={errors.weddingDate?.message}>
          {({ id, describedBy, invalid }) => (
            <TextInput id={id} type="date" aria-describedby={describedBy} aria-invalid={invalid} {...register("weddingDate")} />
          )}
        </Field>
        <Field label="Estimated guests" error={errors.guestCount?.message}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              id={id}
              type="number"
              inputMode="numeric"
              min={1}
              max={2000}
              placeholder="80…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("guestCount", { valueAsNumber: true })}
            />
          )}
        </Field>
        <Field label="Venue" optional error={errors.venue?.message}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              id={id}
              autoComplete="off"
              placeholder="Quinta das Oliveiras…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("venue")}
            />
          )}
        </Field>
        <Field label="Location" error={errors.location?.message}>
          {({ id, describedBy, invalid }) => (
            <TextInput
              id={id}
              autoComplete="off"
              placeholder="Sintra, Portugal…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("location")}
            />
          )}
        </Field>
      </fieldset>

      <fieldset className="mt-16" aria-describedby={errors.services ? "services-error" : undefined}>
        <legend className="mb-6 font-sans text-xl font-light tracking-[-0.015em]">What you&rsquo;d like</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {WEDDING_SERVICES.map((service) => (
            <label
              key={service}
              className="flex min-h-12 cursor-pointer items-center gap-3 border border-line px-4 font-sans text-sm transition-colors has-[:checked]:border-foreground has-[:checked]:bg-[var(--sand)]/70 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
            >
              <input type="checkbox" value={service} className="size-4 accent-[var(--umber)]" {...register("services")} />
              {service}
            </label>
          ))}
        </div>
        {errors.services ? (
          <p id="services-error" className="mt-3 font-sans text-sm text-destructive">
            {errors.services.message}
          </p>
        ) : null}
      </fieldset>

      <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
        <Field label="Photography budget" error={errors.budget?.message}>
          {({ id, describedBy, invalid }) => (
            <SelectInput id={id} aria-describedby={describedBy} aria-invalid={invalid} {...register("budget")}>
              <option value="">Choose a range</option>
              {BUDGET_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </SelectInput>
          )}
        </Field>
        <Field label="Anything else we should know?" optional error={errors.message?.message} className="sm:col-span-2">
          {({ id, describedBy, invalid }) => (
            <TextArea
              id={id}
              rows={5}
              placeholder="How you met, what matters most about the day, the songs you'll dance to…"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              {...register("message")}
            />
          )}
        </Field>
      </div>

      <div className="mt-12 flex flex-col items-start gap-5">
        <SubmitButton pending={isSubmitting} pendingLabel="Sending your enquiry…">
          Send our enquiry
        </SubmitButton>
        {siteConfig.demoMode ? (
          <p className="max-w-sm font-sans text-xs text-muted-foreground">
            Preview build: submissions are simulated and not sent. Include &ldquo;#fail&rdquo; in the last field to preview the error state.
          </p>
        ) : null}
        {requestError ? (
          <div role="alert" className="w-full border-l-2 border-destructive pl-4 text-left font-sans text-sm">
            <p>{requestError}</p>
            <p className="mt-1 text-muted-foreground">Your answers are still here. Submit again when you&rsquo;re ready.</p>
          </div>
        ) : null}
      </div>
    </form>
  );
}
