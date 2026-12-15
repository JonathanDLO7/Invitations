import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { createTemplateDemo } from "@/lib/templates/demo";
import { TemplateInvitation } from "@/lib/templates/renderer";

export default async function TemplatePreviewPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  await requireStaff();

  const demo = createTemplateDemo(key);
  if (!demo) {
    notFound();
  }

  const { templateKey, name, description, ...props } = demo;

  return (
    <div className="relative">
      <div className="fixed left-1/2 top-3 z-50 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1.5 rounded-full border border-gold/30 bg-cream/95 p-1.5 pl-3 shadow-lg backdrop-blur sm:gap-2.5 sm:pl-4">
        <Link
          href="/admin/templates"
          className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-ink transition hover:text-sage sm:text-[0.6rem] sm:tracking-[0.22em]"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          Catálogo
        </Link>
        <span className="h-4 w-px shrink-0 bg-gold/30" />
        <span
          title={description}
          className="truncate text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-sage sm:text-[0.6rem] sm:tracking-[0.22em]"
        >
          {name} · Demo
        </span>
        <Link
          href={`/admin/events/new?template=${encodeURIComponent(templateKey)}`}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-sage-dark px-3 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-cream transition hover:bg-ink sm:px-3.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Crear evento</span>
          <span className="sm:hidden">Crear</span>
        </Link>
      </div>

      <TemplateInvitation templateKey={templateKey} {...props} />
    </div>
  );
}
