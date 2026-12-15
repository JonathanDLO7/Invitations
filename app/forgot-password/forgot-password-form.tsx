"use client";

import Link from "next/link";
import { useActionState } from "react";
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
          className="block text-[0.65rem] font-medium uppercase tracking-[0.25em] text-sage"
        >
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-2 w-full rounded-xl border border-gold/30 bg-ivory px-4 py-3 text-sm text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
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

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-sage-dark px-6 py-3.5 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-cream transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enviando..." : "Enviar enlace"}
      </button>

      <p className="text-center text-xs text-taupe">
        <Link href="/login" className="transition hover:text-ink">
          Volver al acceso
        </Link>
      </p>
    </form>
  );
}
