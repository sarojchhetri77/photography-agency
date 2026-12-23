import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Public-site form controls: native elements, underline style, labelled,
 * with inline errors wired through aria-describedby. Styled by theme tokens
 * so they work on both the agency (dark) and wedding (ivory) sites.
 */

const control =
  "block w-full rounded-none border-0 border-b border-input bg-transparent px-0 py-3 font-sans text-base text-foreground placeholder:text-muted-foreground/70 transition-[border-color] duration-300 focus:border-foreground focus:outline-none focus-visible:outline-none aria-invalid:border-destructive";

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  className?: string;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => React.ReactNode;
}

export function Field({ label, error, hint, optional, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("group/field", className)}>
      <label htmlFor={id} className="block font-sans text-sm text-muted-foreground group-focus-within/field:text-foreground">
        {label}
        {optional ? <span className="text-muted-foreground/80"> (optional)</span> : null}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && !error ? (
        <p id={hintId} className="mt-2 font-sans text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-2 font-sans text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, React.ComponentProps<"input">>(function TextInput(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(control, className)} {...props} />;
});

export const TextArea = forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(function TextArea(
  { className, ...props },
  ref,
) {
  return <textarea ref={ref} className={cn(control, "min-h-36 resize-y leading-relaxed", className)} {...props} />;
});

export const SelectInput = forwardRef<HTMLSelectElement, React.ComponentProps<"select">>(function SelectInput(
  { className, children, ...props },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(control, "appearance-none bg-background pr-8 [&>option]:bg-background [&>option]:text-foreground", className)}
        {...props}
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute top-1/2 right-1 size-3 -translate-y-1/2 text-muted-foreground"
      >
        <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  );
});

export function SubmitButton({ pending, children, pendingLabel }: { pending: boolean; children: React.ReactNode; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="inline-flex min-h-14 items-center justify-center gap-3 bg-foreground px-10 font-sans text-sm text-background transition-colors duration-300 hover:bg-brand hover:text-brand-foreground disabled:cursor-progress disabled:opacity-70"
    >
      {pending ? (
        <>
          <span aria-hidden="true" className="size-3.5 animate-spin rounded-full border border-current border-t-transparent" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
