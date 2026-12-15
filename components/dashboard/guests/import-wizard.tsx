"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  FileUp,
  Info,
  Upload,
  Users,
  X,
} from "lucide-react";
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
const MAX_FILE_BYTES = 2 * 1024 * 1024;

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} KB`;
  return `${Math.round(bytes / 104857.6) / 10} MB`;
}

function validateFile(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension !== "csv" && extension !== "xlsx") {
    return "El archivo debe ser CSV o Excel (.xlsx).";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "El archivo supera el límite de 2 MB.";
  }
  if (file.size === 0) {
    return "El archivo está vacío.";
  }
  return null;
}

function StepHeader({
  step,
  title,
  description,
  status,
}: {
  step: number;
  title: string;
  description: string;
  status: "active" | "done" | "pending";
}) {
  return (
    <div className="flex items-start gap-3">
      <span
        className={
          status === "done"
            ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage-dark text-white"
            : status === "active"
              ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage-dark/10 text-sm font-semibold text-sage-dark ring-1 ring-sage-dark/20"
              : "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-admin-bg text-sm font-semibold text-admin-muted ring-1 ring-admin-border"
        }
      >
        {status === "done" ? <CheckCircle2 className="h-5 w-5" /> : step}
      </span>
      <div className="min-w-0">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-sage-dark">
          Paso {step}
        </p>
        <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-admin-ink sm:text-xl">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-admin-muted">{description}</p>
      </div>
    </div>
  );
}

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
    <Button type="button" size="lg" onClick={download} className="w-full sm:w-auto">
      <Download className="h-4 w-4" />
      Descargar links CSV
    </Button>
  );
}

function ErrorList({ errors }: { errors?: ImportRowError[] }) {
  if (!errors || errors.length === 0) return null;
  return (
    <div className="rounded-2xl border border-destructive/20 bg-destructive/[0.04] p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-destructive">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        Filas con problemas ({errors.length})
      </p>
      <ul className="mt-2 space-y-1 text-xs leading-relaxed text-destructive">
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [preview, previewFormAction, previewPending] = useActionState<
    ImportPreviewState,
    FormData
  >(async (previous, formData) => {
    const result = await previewImportAction(previous, formData);
    if (result.ok) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    return result;
  }, initialPreview);

  const [result, importFormAction, importPending] = useActionState<
    ImportResultState,
    FormData
  >(importGuestsAction, initialResult);

  const uploadedFile = selectedFile;
  const previewReady = Boolean(preview.ok && preview.rows);
  const stepOneDone = previewReady || Boolean(result.ok);
  const stepTwoDone = previewReady || Boolean(result.ok);
  const resultErrors = result.errors ?? [];

  function applyFile(file: File | null) {
    if (!file) return;
    const error = validateFile(file);
    setFileError(error);
    setSelectedFile(error ? null : file);
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      setFileError(null);
      return;
    }
    applyFile(file);
  }

  function handleDrop(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    if (!file) return;

    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      if (fileInputRef.current) fileInputRef.current.files = transfer.files;
    } catch {
      // Si el navegador no permite asignar files, el usuario puede usar el selector.
    }

    applyFile(file);
  }

  function clearFile() {
    setSelectedFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="space-y-5">
      <ol
        className="scrollbar-none flex items-center gap-2 overflow-x-auto rounded-2xl border border-admin-border/80 bg-admin-bg/60 p-2 text-xs sm:gap-3"
        aria-label="Pasos para importar invitados"
      >
        {[
          { n: 1, label: "Descargar plantilla", done: stepOneDone },
          { n: 2, label: "Subir archivo", done: stepTwoDone },
          { n: 3, label: "Revisar e importar", done: Boolean(result.ok) },
        ].map((item) => (
          <li key={item.n} className="flex shrink-0 items-center gap-2">
            <span
              className={
                item.done
                  ? "flex h-7 w-7 items-center justify-center rounded-full bg-sage-dark text-[0.65rem] font-semibold text-white"
                  : "flex h-7 w-7 items-center justify-center rounded-full bg-white text-[0.65rem] font-semibold text-admin-muted ring-1 ring-admin-border"
              }
            >
              {item.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : item.n}
            </span>
            <span className={item.done ? "font-medium text-admin-ink" : "text-admin-muted"}>
              {item.label}
            </span>
            {item.n < 3 ? <span className="h-px w-4 bg-admin-border sm:w-7" aria-hidden /> : null}
          </li>
        ))}
      </ol>

      <section className="rounded-2xl border border-admin-border/80 bg-white p-4 shadow-[0_1px_2px_rgba(23,32,26,0.03)] sm:p-6">
        <StepHeader
          step={1}
          title="Descarga tu plantilla"
          description="Usa la plantilla del evento para que los grupos y mesas se reconozcan automáticamente."
          status={stepOneDone ? "done" : "active"}
        />

        <div className="mt-5 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
          <div className="flex flex-col gap-4 rounded-2xl border border-sage-dark/20 bg-sage-dark/[0.045] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage-dark text-white">
                <FileSpreadsheet className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-admin-ink">Plantilla de este evento</p>
                  <span className="rounded-full bg-sage-dark/10 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide text-sage-dark">
                    Recomendada
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                  Excel con las columnas correctas e incluye los grupos y mesas que ya tienes
                  registrados.
                </p>
              </div>
            </div>
            <Button asChild className="w-full shrink-0 sm:w-auto">
              <a href={`/api/events/${eventId}/guests/import-template`} download>
                <Download className="h-4 w-4" />
                Descargar Excel
              </a>
            </Button>
          </div>

          <div className="rounded-2xl border border-admin-border/80 bg-admin-bg/45 p-4">
            <p className="text-sm font-semibold text-admin-ink">Plantillas genéricas</p>
            <p className="mt-1 text-xs leading-relaxed text-admin-muted">
              Útiles si prefieres capturar los grupos y mesas manualmente en el archivo.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <Button asChild variant="outline" size="sm" className="w-full">
                <a href="/templates/invitados.xlsx" download>
                  <FileSpreadsheet className="h-4 w-4" />
                  Excel genérico
                </a>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full">
                <a href="/templates/invitados.csv" download>
                  <FileText className="h-4 w-4" />
                  CSV genérico
                </a>
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-admin-bg/70 px-3.5 py-3 text-xs leading-relaxed text-admin-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sage-dark" />
          <p>
            Columnas: nombre, email, teléfono, grupo, pases, mesa y notas. La columna{" "}
            <span className="font-medium text-admin-ink">nombre</span> es obligatoria. Máximo
            1,000 filas por archivo.
          </p>
        </div>
      </section>

      <section
        id="paso-2"
        className="scroll-mt-24 rounded-2xl border border-admin-border/80 bg-white p-4 shadow-[0_1px_2px_rgba(23,32,26,0.03)] sm:p-6"
      >
        <StepHeader
          step={2}
          title="Sube tu archivo"
          description="Selecciona el archivo que llenaste. Solo se revisará: todavía no se guarda ningún invitado."
          status={stepTwoDone ? "done" : "active"}
        />

        <form action={previewFormAction} className="mt-5 space-y-3">
          <input type="hidden" name="eventId" value={eventId} />
          <input
            ref={fileInputRef}
            id="guest-import-file"
            name="file"
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="sr-only"
            onChange={handleInputChange}
            disabled={previewPending}
          />

          {uploadedFile ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-sage-dark/25 bg-sage-dark/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sage-dark ring-1 ring-sage-dark/15">
                  <FileUp className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-admin-ink">
                    {uploadedFile.name}
                  </p>
                  <p className="text-xs text-admin-muted">
                    {formatBytes(uploadedFile.size)} · listo para revisar
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1 sm:flex-none">
                  <label htmlFor="guest-import-file" className="cursor-pointer">
                    Cambiar archivo
                  </label>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={clearFile}
                  aria-label="Quitar archivo seleccionado"
                  title="Quitar archivo"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="guest-import-file"
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={
                dragging
                  ? "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sage-dark bg-sage-dark/[0.06] px-5 py-8 text-center transition"
                  : "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-admin-border bg-admin-bg/40 px-5 py-8 text-center transition hover:border-sage-dark/40 hover:bg-sage-dark/[0.03]"
              }
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sage-dark shadow-[0_1px_2px_rgba(23,32,26,0.05)] ring-1 ring-admin-border/80">
                <Upload className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold text-admin-ink">
                Toca para elegir un archivo o arrástralo aquí
              </span>
              <span className="text-xs text-admin-muted">
                CSV o Excel (.xlsx) · máximo 2 MB
              </span>
            </label>
          )}

          {fileError ? (
            <Alert variant="destructive">
              <AlertDescription>{fileError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Button
              type="submit"
              loading={previewPending}
              disabled={!uploadedFile || Boolean(fileError)}
              className="w-full sm:w-auto"
            >
              {previewPending
                ? "Revisando archivo..."
                : previewReady
                  ? "Revisar nuevo archivo"
                  : "Revisar archivo"}
              {!previewPending ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
            {!uploadedFile && !previewReady ? (
              <p className="text-xs text-admin-muted">
                Elige un archivo para habilitar este botón.
              </p>
            ) : null}
          </div>

          {preview.message && !preview.ok ? (
            <Alert variant="destructive">
              <AlertDescription>{preview.message}</AlertDescription>
            </Alert>
          ) : null}
        </form>
      </section>

      {previewReady && preview.rows ? (
        <section className="rounded-2xl border border-admin-border/80 bg-white p-4 shadow-[0_1px_2px_rgba(23,32,26,0.03)] sm:p-6">
          <StepHeader
            step={3}
            title="Revisa y confirma"
            description="Verifica que los datos sean correctos. La importación se realizará solo cuando confirmes."
            status={result.ok ? "done" : "active"}
          />

          {!result.ok ? (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-admin-border/80 bg-admin-bg/50 p-3 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-medium text-admin-ink ring-1 ring-admin-border/80">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-sage-dark" />
                  <span className="max-w-56 truncate">{preview.fileName}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-medium text-admin-ink ring-1 ring-admin-border/80">
                  <Users className="h-3.5 w-3.5 text-sage-dark" />
                  {preview.rows.length} listos para importar
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 font-medium text-emerald-700 ring-1 ring-emerald-200">
                  {preview.rows.length} válidos
                </span>
                {preview.errors?.length ? (
                  <span className="rounded-full bg-amber-50 px-3 py-1.5 font-medium text-amber-800 ring-1 ring-amber-200">
                    {preview.errors.length} con errores
                  </span>
                ) : null}
              </div>

              <ErrorList errors={preview.errors} />

              <div className="overflow-hidden rounded-2xl border border-admin-border/80">
                <div className="max-h-80 overflow-auto">
                  <table className="w-full min-w-[620px] text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-admin-bg/95 text-admin-muted backdrop-blur">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Nombre</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Grupo</th>
                        <th className="px-4 py-3 font-semibold">Pases</th>
                        <th className="px-4 py-3 font-semibold">Mesa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.slice(0, 30).map((row, index) => (
                        <tr
                          key={`${row.full_name}-${index}`}
                          className="border-t border-admin-border/70"
                        >
                          <td className="px-4 py-3 font-medium text-admin-ink">{row.full_name}</td>
                          <td className="px-4 py-3 text-admin-muted">{row.email ?? "—"}</td>
                          <td className="px-4 py-3 text-admin-muted">{row.group_name ?? "—"}</td>
                          <td className="px-4 py-3 text-admin-ink tabular-nums">
                            {row.passes_granted}
                          </td>
                          <td className="px-4 py-3 text-admin-muted">{row.table_name ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {preview.rows.length > 30 ? (
                  <p className="border-t border-admin-border/70 bg-admin-bg/40 px-4 py-2.5 text-xs text-admin-muted">
                    Mostrando las primeras 30 filas de {preview.rows.length}.
                  </p>
                ) : null}
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-admin-bg/70 px-3.5 py-3 text-xs leading-relaxed text-admin-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sage-dark" />
                <p>
                  Al confirmar se crearán los invitados y se generará un link único para cada uno.
                  Los correos que ya existan en el evento se omitirán.
                </p>
              </div>

              {result.message && !result.ok ? (
                <Alert variant="destructive">
                  <AlertDescription>{result.message}</AlertDescription>
                </Alert>
              ) : null}

              <form action={importFormAction} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <input type="hidden" name="eventId" value={eventId} />
                <input type="hidden" name="rows" value={JSON.stringify(preview.rows)} />
                <Button type="submit" loading={importPending} className="w-full sm:w-auto">
                  {importPending
                    ? "Importando invitados..."
                    : `Confirmar e importar ${preview.rows.length} ${
                        preview.rows.length === 1 ? "invitado" : "invitados"
                      }`}
                </Button>
                <Button asChild variant="ghost" className="w-full sm:w-auto">
                  <a href="#paso-2">Analizar otro archivo</a>
                </Button>
              </form>
            </div>
          ) : (
            <div className="mt-5 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-admin-ink">
                    Invitados importados correctamente
                  </h3>
                  <p className="mt-1 text-sm text-admin-muted">
                    Se importaron <strong className="text-admin-ink">{result.imported ?? 0}</strong>{" "}
                    invitados
                    {result.skipped ? ` y se omitieron ${result.skipped}` : ""}.{" "}
                    {resultErrors.length > 0
                      ? `Revisa ${resultErrors.length} fila(s) con problemas.`
                      : "Todos los links están listos para descargarse."}
                  </p>
                </div>
              </div>

              <ErrorList errors={resultErrors} />

              {result.linksCsv ? (
                <div className="rounded-2xl border border-gold/35 bg-white p-4">
                  <p className="text-sm font-semibold text-admin-ink">
                    Descarga los links de invitación ahora
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                    Por seguridad, los links completos solo se muestran en este momento. Si cierras
                    o recargas la página, tendrás que regenerarlos.
                  </p>
                  <div className="mt-3">
                    <DownloadLinksButton csv={result.linksCsv} />
                  </div>
                </div>
              ) : null}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button asChild className="w-full sm:w-auto">
                  <Link href={basePath}>
                    <Users className="h-4 w-4" />
                    Ver invitados
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link href={`${basePath}/import`}>Importar otro archivo</Link>
                </Button>
              </div>
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
