import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireEventAccess } from "@/lib/auth/guard";
import {
  getEventConfig,
  parseWeddingConfig,
  toInvitationEvent,
} from "@/lib/events/mapper";
import { TemplateInvitation } from "@/lib/templates/renderer";

const previewGuest = {
  id: "preview-guest",
  fullName: "Invitado de ejemplo",
  passesGranted: 2,
  passesConfirmed: 0,
  rsvpStatus: "pending" as const,
};

export default async function ClientEventPreviewPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireEventAccess(eventId);

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) {
    notFound();
  }

  const config = getEventConfig(event);
  const wasInvalid = parseWeddingConfig(event.template_config) === null;

  return (
    <div className="relative">
      <div className="fixed left-1/2 top-3 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-gold/30 bg-cream/95 px-3 py-2 shadow-lg backdrop-blur">
        <Link
          href={`/cliente/${event.id}/design`}
          className="inline-flex items-center gap-1.5 text-[0.6rem] font-medium uppercase tracking-[0.22em] text-ink transition hover:text-sage"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al diseño
        </Link>
        <span className="h-4 w-px bg-gold/30" />
        <span className="text-[0.6rem] uppercase tracking-[0.22em] text-sage">
          Vista previa
        </span>
      </div>

      {wasInvalid ? (
        <div className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-center text-xs text-destructive">
          La configuración guardada no es válida; se muestran valores por defecto.
        </div>
      ) : null}

      <TemplateInvitation
        templateKey={event.template_key}
        event={toInvitationEvent(event)}
        guest={previewGuest}
        config={config}
        token="preview"
        preview
      />
    </div>
  );
}
