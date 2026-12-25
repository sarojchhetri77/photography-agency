"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useEffect, useRef, useState } from "react";
import { type LoginState, login } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

const EMPTY: LoginState = { email: "" };

/** Where to go after signing in. A leaf of its own, so the rest of the page stays static. */
function NextPage() {
  return <input type="hidden" name="next" value={useSearchParams().get("next") ?? ""} />;
}

const field =
  "block h-12 w-full rounded-md border bg-sidebar-accent px-3.5 text-base text-sidebar-foreground outline-none focus-visible:border-sidebar-ring focus-visible:ring-2 focus-visible:ring-sidebar-ring/40";
const problem = "mt-2 text-sm text-[#f0a493]";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, EMPTY);
  const [shown, setShown] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const { errors, message } = state;

  useEffect(() => {
    if (errors?.email) emailRef.current?.focus();
    else if (errors?.password || message) passwordRef.current?.focus();
  }, [errors, message, state]);

  return (
    <form action={action} noValidate className="mt-9 space-y-6">
      <Suspense>
        <NextPage />
      </Suspense>

      <div>
        <label htmlFor="login-email" className="mb-2 block text-sm">
          Email
        </label>
        <input
          ref={emailRef}
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.email}
          aria-invalid={Boolean(errors?.email)}
          aria-describedby={errors?.email ? "login-email-error" : undefined}
          className={cn(field, errors?.email ? "border-[#f0a493]" : "border-[#57504a]")}
        />
        {errors?.email ? (
          <p id="login-email-error" className={problem}>
            {errors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="login-password" className="mb-2 block text-sm">
          Password
        </label>
        <div className="relative">
          <input
            ref={passwordRef}
            id="login-password"
            name="password"
            type={shown ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errors?.password)}
            aria-describedby={errors?.password ? "login-password-error" : undefined}
            className={cn(field, "pr-18", errors?.password ? "border-[#f0a493]" : "border-[#57504a]")}
          />
          <button
            type="button"
            aria-pressed={shown}
            aria-label="Show password"
            aria-controls="login-password"
            onClick={() => setShown(!shown)}
            className="absolute inset-y-1 right-1 rounded px-3 text-sm text-sidebar-foreground/75 outline-none hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            {shown ? "Hide" : "Show"}
          </button>
        </div>
        {errors?.password ? (
          <p id="login-password-error" className={problem}>
            {errors.password}
          </p>
        ) : null}
      </div>

      <div role="alert">
        {message ? <p className="border-l-2 border-[#f0a493] pl-3.5 text-sm leading-relaxed text-[#f6cfc5]">{message}</p> : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-md bg-sidebar-primary text-[0.9375rem] font-medium text-sidebar-primary-foreground transition-colors outline-none hover:bg-[#dccaa6] focus-visible:ring-2 focus-visible:ring-sidebar-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar disabled:opacity-70"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
