"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePasswordAction } from "@/lib/auth/password-actions";
import { initialActionState } from "@/lib/validation/common";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(
    updatePasswordAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          htmlFor="password"
          className="block text-[0.65rem] font-medium uppercase tracking-[0.25em] text-sage"
        >
          Nueva contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="mt-2 w-full rounded-xl border border-gold/30 bg-ivory px-4 py-3 text-sm text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
          placeholder="••••••••"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="mt-2 text-xs text-red-700">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="confirm"
          className="block text-[0.65rem] font-medium uppercase tracking-[0.25em] text-sage"
        >
          Confirmar contraseña
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="mt-2 w-full rounded-xl border border-gold/30 bg-ivory px-4 py-3 text-sm text-ink outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
          placeholder="••••••••"
        />
        {state.fieldErrors?.confirm?.[0] ? (
          <p className="mt-2 text-xs text-red-700">{state.fieldErrors.confirm[0]}</p>
        ) : null}
      </div>

      {state.message && !state.ok ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-sage-dark px-6 py-3.5 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-cream transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Guardando..." : "Guardar contraseña"}
      </button>

      <p className="text-center text-xs text-taupe">
        <Link href="/login" className="transition hover:text-ink">
          Volver al acceso
        </Link>
      </p>
    </form>
  );
}
