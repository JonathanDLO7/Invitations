import { requireAdmin } from "@/lib/auth/guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageHeader } from "@/components/dashboard/page-header";
import { UsersManager, type ManagedUser } from "@/components/dashboard/users/users-manager";
import type { AppRole } from "@/lib/auth/roles";

export default async function UsersSettingsPage() {
  const { supabase, user } = await requireAdmin();
  const admin = createAdminClient();

  const [{ data: authData }, { data: profiles }, { data: clients }, { data: members }] =
    await Promise.all([
      admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabase.from("profiles").select("id, role"),
      supabase.from("clients").select("id, name, user_id"),
      supabase.from("event_members").select("user_id"),
    ]);

  const roleById = new Map<string, AppRole>();
  for (const profile of profiles ?? []) {
    roleById.set(profile.id, profile.role as AppRole);
  }

  const clientsByUser = new Map<string, { id: string; name: string }[]>();
  for (const client of clients ?? []) {
    if (!client.user_id) continue;
    const list = clientsByUser.get(client.user_id) ?? [];
    list.push({ id: client.id, name: client.name });
    clientsByUser.set(client.user_id, list);
  }

  const eventCount = new Map<string, number>();
  for (const member of members ?? []) {
    eventCount.set(member.user_id, (eventCount.get(member.user_id) ?? 0) + 1);
  }

  const users: ManagedUser[] = (authData?.users ?? [])
    .map((candidate) => ({
      id: candidate.id,
      email: candidate.email ?? "",
      fullName:
        (candidate.user_metadata?.full_name as string | undefined) ??
        candidate.email ??
        "Sin nombre",
      role: roleById.get(candidate.id) ?? "cliente",
      linkedClients: clientsByUser.get(candidate.id) ?? [],
      eventCount: eventCount.get(candidate.id) ?? 0,
    }))
    .sort((a, b) => a.email.localeCompare(b.email));

  const clientOptions = (clients ?? [])
    .map((client) => ({ id: client.id, name: client.name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ajustes"
        title="Usuarios y roles"
        description="Crea usuarios, asigna roles y vincula clientes con sus eventos."
      />

      <UsersManager
        users={users}
        clients={clientOptions}
        currentUserId={user.id}
      />
    </div>
  );
}
