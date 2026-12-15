"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

function safeNextPath(nextPath?: string) {
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return "/dashboard";
  }
  return nextPath;
}

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-gold/30 bg-ivory/80 px-4 text-base text-ink shadow-[inset_0_1px_2px_rgba(46,42,37,0.04)] outline-none transition placeholder:text-taupe/55 hover:border-gold/50 focus:border-gold focus:ring-4 focus:ring-gold/15";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(
        signInError.message === "Invalid login credentials"
          ? "Correo o contraseña incorrectos."
          : signInError.message,
      );
      setLoading(false);
      return;
    }

    router.replace(safeNextPath(nextPath));
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-sage">
          Correo
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe/70" />
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={`${fieldClass} pl-10`}
            placeholder="tu@correo.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="block text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-sage">
          Contraseña
        </label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe/70" />
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`${fieldClass} pl-10`}
            placeholder="••••••••"
          />
        </div>
      </div>

      <div className="text-right">
        <Link
          href="/forgot-password"
          className="inline-flex min-h-10 items-center text-xs font-medium text-sage transition hover:text-ink"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      {error ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" loading={loading} className="w-full rounded-full bg-sage-dark tracking-[0.08em] hover:bg-ink">
        {loading ? "Ingresando..." : "Ingresar"}
        {!loading ? <ArrowRight className="h-4 w-4" /> : null}
      </Button>
    </form>
  );
}
