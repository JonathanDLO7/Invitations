"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/observability/logger";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportError("app.error", error, { digest: error.digest });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6 py-16 text-center">
      <div className="max-w-md">
        <h1 className="font-semibold tracking-tight text-2xl text-admin-ink">
          Algo salió mal
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-admin-muted">
          Ocurrió un error inesperado. Intenta de nuevo en un momento.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-sage-dark px-5 text-sm font-medium text-white transition hover:opacity-90"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}
