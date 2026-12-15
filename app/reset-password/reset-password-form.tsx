"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { updatePasswordAction } from "@/lib/auth/password-actions";
import { initialActionState } from "@/lib/validation/common";

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-gold/30 bg-ivory/80 px-4 text-base text-ink outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/15";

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
          className="block text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-sage"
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
          className={fieldClass}
          placeholder="••••••••"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="mt-2 text-xs text-red-700">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="confirm"
          className="block text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-sage"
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
          className={fieldClass}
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

      <Button type="submit" size="lg" loading={pending} className="w-full rounded-full bg-sage-dark hover:bg-ink">
        {pending ? "Guardando..." : "Guardar contraseña"}
      </Button>

      <p className="text-center text-xs text-taupe">
        <Link href="/login" className="inline-flex min-h-10 items-center transition hover:text-ink">
          Volver al acceso
        </Link>
      </p>
    </form>
  );
}
