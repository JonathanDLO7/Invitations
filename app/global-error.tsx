"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/observability/logger";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportError("app.global-error", error, { digest: error.digest });
  }, [error]);

  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#f9f5ec",
          color: "#2e2a25",
        }}
      >
        <div style={{ maxWidth: 420, padding: 32, textAlign: "center" }}>
          <h1 style={{ fontSize: 22, fontWeight: 600 }}>Algo salió mal</h1>
          <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6, color: "#7b7268" }}>
            Ocurrió un error inesperado. Intenta de nuevo en un momento.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              height: 40,
              padding: "0 20px",
              borderRadius: 10,
              border: "none",
              background: "#47513f",
              color: "#fff",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
