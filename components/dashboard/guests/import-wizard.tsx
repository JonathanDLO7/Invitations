"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { ImportRowError } from "@/lib/guests/import";
import type {
  ImportPreviewState,
  ImportResultState,
} from "@/app/(dashboard)/admin/events/[eventId]/guests/import/actions";
import {
  importGuestsAction,
  previewImportAction,
} from "@/app/(dashboard)/admin/events/[eventId]/guests/import/actions";

const initialPreview: ImportPreviewState = { ok: false };
const initialResult: ImportResultState = { ok: false };

function DownloadLinksButton({ csv }: { csv: string }) {
  function download() {
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "links-invitados.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button type="button" onClick={download} className="h-10 px-5">
      Descargar links CSV
    </Button>
  );
}

function ErrorList({ errors }: { errors?: ImportRowError[] }) {
  if (!errors || errors.length === 0) return null;
  return (
    <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3">
      <p className="text-xs font-medium text-destructive">Filas con problemas</p>
      <ul className="mt-2 space-y-1 text-xs text-destructive">
        {errors.slice(0, 20).map((error) => (
          <li key={`${error.row}-${error.message}`}>
            Fila {error.row}: {error.message}
          </li>
        ))}
      </ul>
      {errors.length > 20 ? (
        <p className="mt-2 text-xs text-destructive">Y {errors.length - 20} más.</p>
      ) : null}
    </div>
  );
}

export function ImportWizard({ eventId, basePath }: { eventId: string; basePath: string }) {
  const [preview, previewFormAction, previewPending] = useActionState<
    ImportPreviewState,
    FormData
  >(previewImportAction, initialPreview);

  const [result, importFormAction, importPending] = useActionState<
    ImportResultState,
    FormData
  >(importGuestsAction, initialResult);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-admin-border bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold tracking-tight text-2xl text-admin-ink">1. Sube el archivo</h2>
            <p className="mt-1 text-sm text-admin-muted">
              CSV o XLSX. Columnas: nombre, email, teléfono, grupo, pases, mesa, notas.
              Máximo 1,000 filas / 2 MB.
            </p>
          </div>
          <div className="flex flex-col items-start gap-1.5 text-xs uppercase tracking-[0.2em] text-sage-dark sm:items-end">
            <a
              href="/templates/invitados.xlsx"
              download
              className="underline-offset-4 hover:underline"
            >
              Descargar plantilla Excel
            </a>
            <a
              href="/templates/invitados.csv"
              download
              className="underline-offset-4 hover:underline"
            >
              Descargar plantilla CSV
            </a>
            <a
              href={`/api/events/${eventId}/guests/import-template`}
              className="underline-offset-4 hover:underline"
            >
              Plantilla de este evento
            </a>
          </div>
        </div>

        <form action={previewFormAction} encType="multipart/form-data" className="mt-4 space-y-3">
          <input type="hidden" name="eventId" value={eventId} />
          <input
            type="file"
            name="file"
            accept=".csv,.xlsx"
            required
            className="block w-full cursor-pointer rounded-xl border border-input bg-admin-bg px-3 py-2 text-sm"
          />
          <Button type="submit" disabled={previewPending} className="h-10 px-5">
            {previewPending ? "Analizando..." : "Analizar archivo"}
          </Button>
        </form>

        {preview.message && !preview.ok ? (
          <Alert variant="destructive" className="mt-3">
            <AlertDescription>{preview.message}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      {preview.ok && preview.rows ? (
        <div className="space-y-4 rounded-xl border border-admin-border bg-white p-5">
          <div>
            <h2 className="font-semibold tracking-tight text-2xl text-admin-ink">2. Revisa y confirma</h2>
            <p className="mt-1 text-sm text-admin-muted">
              {preview.fileName} · {preview.rows.length} filas válidas de {preview.total}.
            </p>
          </div>

          <ErrorList errors={preview.errors} />

          <div className="max-h-72 overflow-auto rounded-xl border border-admin-border">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-sage-dark">
                <tr>
                  <th className="px-3 py-2">Nombre</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Grupo</th>
                  <th className="px-3 py-2">Pases</th>
                  <th className="px-3 py-2">Mesa</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.slice(0, 30).map((row, index) => (
                  <tr key={`${row.full_name}-${index}`} className="border-t border-admin-border">
                    <td className="px-3 py-2 text-admin-ink">{row.full_name}</td>
                    <td className="px-3 py-2 text-admin-muted">{row.email ?? "—"}</td>
                    <td className="px-3 py-2 text-admin-muted">{row.group_name ?? "—"}</td>
                    <td className="px-3 py-2 text-admin-ink">{row.passes_granted}</td>
                    <td className="px-3 py-2 text-admin-muted">{row.table_name ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {preview.rows.length > 30 ? (
            <p className="text-xs text-admin-muted">Mostrando las primeras 30 filas.</p>
          ) : null}

          <form action={importFormAction}>
            <input type="hidden" name="eventId" value={eventId} />
            <input type="hidden" name="rows" value={JSON.stringify(preview.rows)} />
            <Button type="submit" disabled={importPending} className="h-10 px-5">
              {importPending
                ? "Importando..."
                : `Importar ${preview.rows.length} ${preview.rows.length === 1 ? "invitado" : "invitados"}`}
            </Button>
          </form>

          {result.message && !result.ok ? (
            <Alert variant="destructive">
              <AlertDescription>{result.message}</AlertDescription>
            </Alert>
          ) : null}

          {result.ok ? (
            <div className="space-y-3 rounded-xl border border-admin-border bg-admin-bg p-4">
              <p className="text-sm text-admin-ink">
                Importados: <strong>{result.imported}</strong>
                {result.skipped ? ` · Omitidos: ${result.skipped}` : ""}
              </p>
              <ErrorList errors={result.errors} />
              {result.linksCsv ? <DownloadLinksButton csv={result.linksCsv} /> : null}
              <p className="text-xs text-admin-muted">
                Descarga los links ahora: por seguridad no se guardan en claro y no se podrán
                recuperar después.
              </p>
              <Button asChild variant="outline" className="h-10">
                <Link href={basePath}>Ver invitados</Link>
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
