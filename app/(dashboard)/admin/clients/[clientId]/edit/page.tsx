import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClientForm } from "@/components/dashboard/clients/client-form";
import { updateClientAction } from "../../actions";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const { supabase } = await requireStaff();

  const { data: client } = await supabase
    .from("clients")
    .select("id, name, email, phone, company, notes")
    .eq("id", clientId)
    .maybeSingle();

  if (!client) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Clientes"
        title="Editar cliente"
        description="Actualiza los datos de contacto y notas internas."
      />

      <div className="rounded-2xl border border-admin-border bg-white/70 p-6 sm:p-8">
        <ClientForm
          action={updateClientAction}
          initial={client}
          submitLabel="Guardar cambios"
          cancelHref={`/admin/clients/${client.id}`}
        />
      </div>
    </div>
  );
}
