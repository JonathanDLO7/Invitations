"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, LayoutTemplate } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { changeEventTemplateAction } from "@/app/(dashboard)/admin/events/actions";
import type { TemplateCatalogEntry } from "@/lib/templates/catalog";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import { cn } from "@/lib/utils";
import { TemplateThumbnail } from "./template-thumbnail";

export function TemplateSwitcher({
  eventId,
  currentKey,
  templates,
}: {
  eventId: string;
  currentKey: string;
  templates: TemplateCatalogEntry[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState(currentKey);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const selected = templates.find((template) => template.key === selectedKey);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setSelectedKey(currentKey);
      setError(null);
    }
  }

  function applyTemplate() {
    setError(null);
    setMessage(null);
    const formData = new FormData();
    formData.set("eventId", eventId);
    formData.set("templateKey", selectedKey);

    startTransition(async () => {
      const result: ActionState = await changeEventTemplateAction(
        initialActionState,
        formData,
      );
      if (!result.ok) {
        setError(result.message ?? "No se pudo cambiar la plantilla.");
        return;
      }
      setOpen(false);
      setMessage(result.message ?? "Plantilla actualizada.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button type="button" variant="outline">
            <LayoutTemplate className="h-4 w-4" />
            Cambiar plantilla
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Cambiar plantilla del evento</DialogTitle>
            <DialogDescription>
              Se conservarán tus textos, paleta, secciones, invitados y RSVP. Solo cambia el
              diseño visual de la invitación.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-3">
            {templates.map((template) => {
              const active = template.key === selectedKey;
              const inUse = template.key === currentKey;
              return (
                <button
                  key={template.key}
                  type="button"
                  onClick={() => setSelectedKey(template.key)}
                  aria-pressed={active}
                  className={cn(
                    "group overflow-hidden rounded-2xl border bg-white text-left transition",
                    active
                      ? "border-sage-dark ring-2 ring-sage-dark/20"
                      : "border-admin-border hover:border-sage-dark/35 hover:shadow-[0_12px_28px_-22px_rgba(23,32,26,0.5)]",
                  )}
                >
                  <div className="relative">
                    <TemplateThumbnail entry={template} />
                    {active ? (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-sage-dark text-white shadow">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-admin-ink">{template.name}</p>
                      {inUse ? (
                        <span className="rounded-full bg-sage-dark/10 px-2 py-0.5 text-[0.55rem] font-semibold uppercase tracking-wide text-sage-dark">
                          En uso
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-admin-muted">
                      {template.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {selected ? (
            <div className="rounded-2xl border border-admin-border/80 bg-admin-bg/50 p-4">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-sage-dark">
                {selected.name}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-admin-muted">
                {selected.description}
              </p>
              <ul className="mt-3 grid gap-1.5 text-xs text-admin-muted sm:grid-cols-2">
                {selected.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-dark" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              loading={pending}
              disabled={!selected || selectedKey === currentKey}
              onClick={applyTemplate}
              className="w-full sm:w-auto"
            >
              {pending
                ? "Aplicando..."
                : selectedKey === currentKey
                  ? "Plantilla actual"
                  : `Aplicar ${selected?.name ?? "plantilla"}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {message ? (
        <p role="status" className="text-xs font-medium text-sage-dark">
          {message}
        </p>
      ) : null}
    </div>
  );
}
