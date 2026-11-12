import { requireStaff } from "@/lib/auth/guard";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClientForm } from "@/components/dashboard/clients/client-form";
import { createClientAction } from "../actions";

export default async function NewClientPage() {
  await requireStaff();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Clientes"
        title="Nuevo cliente"
        description="Registra a la persona o pareja que contrata el evento."
      />

      <div className="rounded-2xl border border-admin-border bg-white/70 p-6 sm:p-8">
        <ClientForm
          action={createClientAction}
          submitLabel="Crear cliente"
          cancelHref="/admin/clients"
        />
      </div>
    </div>
  );
}
