import Link from "next/link";
import { ArrowUpRight, Check, Eye, Info, Plus, Sparkles } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { listTemplateCatalog } from "@/lib/templates/catalog";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { TemplateThumbnail } from "@/components/dashboard/templates/template-thumbnail";

export default async function TemplatesCatalogPage() {
  const { supabase } = await requireStaff();
  const { data: events } = await supabase.from("events").select("id, template_key, status");

  const usage = new Map<string, { total: number; active: number }>();
  for (const event of events ?? []) {
    const current = usage.get(event.template_key) ?? { total: 0, active: 0 };
    current.total += 1;
    if (event.status === "active") current.active += 1;
    usage.set(event.template_key, current);
  }

  const templates = listTemplateCatalog();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title="Plantillas de invitación"
        description="Compara los diseños disponibles, mira una vista previa real y elige la mejor para cada evento. Todas comparten la misma configuración, así que puedes cambiar de plantilla sin perder contenido."
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/events">
              Ver eventos
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-admin-border/80 bg-white p-4 shadow-[0_1px_2px_rgba(23,32,26,0.03)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage-dark/[0.08] text-sage-dark">
            <Info className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-admin-ink">
              ¿Quieres cambiar la plantilla de un evento que ya existe?
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-admin-muted">
              Entra al evento, abre la pestaña <strong className="text-admin-ink">Plantilla</strong> y
              usa el botón <strong className="text-admin-ink">Cambiar plantilla</strong>. Se
              conservan textos, paleta, invitados y RSVP.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((template) => {
          const counts = usage.get(template.key) ?? { total: 0, active: 0 };
          const inUse = counts.total > 0;
          return (
            <article
              key={template.key}
              className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-admin-border/80 bg-white shadow-[0_1px_2px_rgba(23,32,26,0.035)] transition hover:border-sage-dark/25 hover:shadow-[0_22px_50px_-34px_rgba(23,32,26,0.45)]"
            >
              <div className="relative">
                <TemplateThumbnail entry={template} />
                {inUse ? (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-wide text-sage-dark shadow-sm backdrop-blur">
                    <Sparkles className="h-3 w-3" />
                    En uso
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-[1.7rem] font-light leading-none tracking-tight text-admin-ink">
                      {template.name}
                    </h2>
                    <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sage-dark">
                      {template.tagline}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-6 text-admin-muted">{template.description}</p>

                <ul className="mt-4 space-y-2">
                  {template.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2 text-xs leading-5 text-admin-muted">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sage-dark/10 text-sage-dark">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      {highlight}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.7rem] text-admin-muted">
                  <span className="rounded-full bg-admin-bg px-2.5 py-1">
                    {template.recommendedFor}
                  </span>
                  {inUse ? (
                    <Link
                      href={`/admin/events?template=${encodeURIComponent(template.key)}`}
                      className="rounded-full bg-sage-dark/[0.08] px-2.5 py-1 font-medium text-sage-dark transition hover:bg-sage-dark/15"
                    >
                      {counts.total} {counts.total === 1 ? "evento" : "eventos"} · {counts.active}{" "}
                      activos
                    </Link>
                  ) : (
                    <span className="rounded-full bg-admin-bg px-2.5 py-1">Sin eventos aún</span>
                  )}
                </div>

                <div className="mt-5 grid gap-2 border-t border-admin-border/70 pt-4">
                  <Button asChild variant="outline" className="w-full">
                    <a
                      href={`/admin/templates/${template.key}/preview`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Eye className="h-4 w-4" />
                      Ver vista previa
                    </a>
                  </Button>
                  <Button asChild className="w-full">
                    <Link href={`/admin/events/new?template=${encodeURIComponent(template.key)}`}>
                      <Plus className="h-4 w-4" />
                      Crear evento con esta plantilla
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
