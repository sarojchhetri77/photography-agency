"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useState } from "react";
import { type UseFormRegisterReturn, useForm } from "react-hook-form";
import { Field, SubmitButton, TextArea, TextInput } from "@/components/shared/forms/fields";
import { siteConfig } from "@/config/site";
import { enquiryService } from "@/features/enquiries/enquiry.service";
import { type GeneralEnquiryInput, PHOTOGRAPHY_SERVICES, generalEnquirySchema } from "@/features/enquiries/schema";
import { cn } from "@/lib/utils";

const defaults: GeneralEnquiryInput = {
  name: "",
  email: "",
  phone: "",
  service: "",
  eventDate: "",
  location: "",
  message: "",
};

/** A loop of pencil round a word, overshooting its start the way a hand does. */
const LOOP = "M22 12C52 2 93 6 97 42C100 78 70 97 40 95C12 93 1 74 4 46C7 20 34 6 68 9";

interface EnquiryFormProps {
  /** Called once the enquiry has gone; the button stays busy until it settles. */
  onSent: (values: GeneralEnquiryInput) => Promise<void> | void;
  /** Sits beside the button, at the foot of the form. */
  children?: React.ReactNode;
}

/** The enquiry, written on the back of a print (enquiry-print.tsx sets the paper's colours). */
export function EnquiryForm({ onSent, children }: EnquiryFormProps) {
  const [requestError, setRequestError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<GeneralEnquiryInput>({ resolver: zodResolver(generalEnquirySchema), defaultValues: defaults, mode: "onTouched" });

  async function onSubmit(values: GeneralEnquiryInput) {
    setRequestError(null);
    try {
      await enquiryService.create({ kind: "general", data: values });
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "Something went wrong. Try again in a moment.");
      return;
    }
    await onSent(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-x-10 gap-y-9 sm:grid-cols-6" aria-label="Project enquiry">
      <Suspense fallback={null}>
        <ServiceFromLink onFound={(service) => setValue("service", service)} />
      </Suspense>

      <ServiceChoice className="sm:col-span-6" error={errors.service?.message} field={register("service")} />

      <Field label="What you’re making, and who it’s for" error={errors.message?.message} className="sm:col-span-6">
        {({ id, describedBy, invalid }) => (
          <TextArea
            id={id}
            rows={4}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            className="ruled mt-1 min-h-[10rem] border-b-0 py-0 text-lg focus:[--input:var(--foreground)] aria-invalid:[--input:var(--destructive)]"
            {...register("message")}
          />
        )}
      </Field>

      <Field label="Where" optional error={errors.location?.message} className="sm:col-span-3">
        {({ id, describedBy, invalid }) => (
          <TextInput
            id={id}
            autoComplete="off"
            className="text-lg"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            {...register("location")}
          />
        )}
      </Field>
      <Field label="When, roughly" optional error={errors.eventDate?.message} className="sm:col-span-3">
        {({ id, describedBy, invalid }) => (
          <TextInput
            id={id}
            type="date"
            className="h-[3.3rem] text-lg"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            {...register("eventDate")}
          />
        )}
      </Field>

      <Field label="Your name" error={errors.name?.message} className="sm:col-span-2">
        {({ id, describedBy, invalid }) => (
          <TextInput
            id={id}
            autoComplete="name"
            className="text-lg"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            {...register("name")}
          />
        )}
      </Field>
      <Field label="Email" error={errors.email?.message} className="sm:col-span-2">
        {({ id, describedBy, invalid }) => (
          <TextInput
            id={id}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            className="text-lg"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            {...register("email")}
          />
        )}
      </Field>
      <Field label="Phone" optional error={errors.phone?.message} className="sm:col-span-2">
        {({ id, describedBy, invalid }) => (
          <TextInput
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="text-lg"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            {...register("phone")}
          />
        )}
      </Field>

      {requestError ? (
        <div role="alert" className="border-l-2 border-destructive pl-4 font-sans text-sm sm:col-span-6">
          <p className="text-foreground">{requestError}</p>
          <p className="mt-1 text-muted-foreground">Your answers are still here. Send it again when you&rsquo;re ready.</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-10 pt-2 sm:col-span-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SubmitButton pending={isSubmitting} pendingLabel="Sending enquiry…">
            Send enquiry
          </SubmitButton>
          {siteConfig.demoMode ? (
            <p className="mt-4 max-w-[34ch] font-sans text-xs leading-relaxed text-muted-foreground">
              Preview build: submissions are simulated and not sent. Include &ldquo;#fail&rdquo; in your message to preview the error state.
            </p>
          ) : null}
        </div>
        {children}
      </div>
    </form>
  );
}

/** The kinds of photography, one of them ringed in pencil. Native radio buttons underneath. */
function ServiceChoice({ field, error, className }: { field: UseFormRegisterReturn; error?: string; className?: string }) {
  const errorId = useId();
  return (
    <fieldset className={className} aria-describedby={error ? errorId : undefined}>
      <legend className="font-sans text-sm text-muted-foreground">Type of photography</legend>
      <div className="mt-2 -ml-3 flex flex-wrap gap-x-4 gap-y-1">
        {PHOTOGRAPHY_SERVICES.map((service) => (
          <label key={service} className="group relative inline-flex min-h-11 cursor-pointer items-center px-3">
            <input
              type="radio"
              value={service}
              className="peer absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
              {...field}
            />
            <span
              className={cn(
                "font-display text-[clamp(1.375rem,1.9vw,1.75rem)] leading-tight text-foreground/70 transition-colors duration-300",
                "group-hover:text-foreground peer-checked:text-foreground peer-focus-visible:underline peer-focus-visible:decoration-1 peer-focus-visible:underline-offset-4",
              )}
            >
              {service}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -inset-x-1.5 inset-y-0 h-full w-[calc(100%+0.75rem)] overflow-visible text-[var(--stamp)] [stroke-dasharray:900] [stroke-dashoffset:900] peer-checked:transition-[stroke-dashoffset] peer-checked:duration-1000 peer-checked:ease-out peer-checked:[stroke-dashoffset:0]"
            >
              <path d={LOOP} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </label>
        ))}
      </div>
      {error ? (
        <p id={errorId} className="mt-2 font-sans text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/** "Enquire about …" links on /services arrive as `/contact?service=Portraiture`: ring it. */
function ServiceFromLink({ onFound }: { onFound: (service: string) => void }) {
  const service = useSearchParams().get("service");
  useEffect(() => {
    if (service && PHOTOGRAPHY_SERVICES.some((name) => name === service)) onFound(service);
    // Once per link; typing in the form re-renders this with a new callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service]);
  return null;
}
