"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { requestPasswordResetAction } from "@/lib/auth/password-actions";
import { initialActionState } from "@/lib/validation/common";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="block text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-sage"
        >
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-2 h-12 w-full rounded-xl border border-gold/30 bg-ivory/80 px-4 text-base text-ink outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/15"
          placeholder="tu@correo.com"
        />
        {state.fieldErrors?.email?.[0] ? (
          <p className="mt-2 text-xs text-red-700">{state.fieldErrors.email[0]}</p>
        ) : null}
      </div>

      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.ok
              ? "rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-sage-dark"
              : "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          }
        >
          {state.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" loading={pending} className="w-full rounded-full bg-sage-dark hover:bg-ink">
        {pending ? "Enviando..." : "Enviar enlace"}
      </Button>

      <p className="text-center text-xs text-taupe">
        <Link href="/login" className="inline-flex min-h-10 items-center transition hover:text-ink">
          Volver al acceso
        </Link>
      </p>
    </form>
  );
}
