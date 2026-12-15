"use client";

import { useActionState, useState } from "react";
import { BadgeCheck, Building2, KeyRound, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionCard } from "@/components/dashboard/section-card";
import { FormField } from "@/components/dashboard/form-field";
import { roleLabels, type AppRole } from "@/lib/auth/roles";
import {
  createUserAction,
  deleteUserAction,
  linkClientUserAction,
  updateUserRoleAction,
} from "@/lib/users/actions";
import {
  isDemoClientName,
  pickDefaultClientId,
  type ClientOption,
} from "@/lib/users/client-options";
import type { UserActionState } from "@/lib/validation/user";

export type ManagedUser = {
  id: string;
  email: string;
  fullName: string;
  role: AppRole;
  linkedClients: { id: string; name: string }[];
  eventCount: number;
};

type UsersManagerProps = {
  users: ManagedUser[];
  clients: ClientOption[];
  currentUserId: string;
};

const initialUserState: UserActionState = { ok: false };

const roleOptions: AppRole[] = ["admin", "staff", "cliente"];

function Feedback({ state }: { state: UserActionState }) {
  if (!state.message) return null;
  return (
    <p
      role="status"
      className={
        state.ok
          ? "w-full text-xs font-medium text-sage-dark"
          : "w-full text-xs font-medium text-destructive"
      }
    >
      {state.message}
    </p>
  );
}

function CreateUserForm() {
  const [state, formAction, pending] = useActionState(createUserAction, initialUserState);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <FormField
        htmlFor="new-email"
        label="Correo"
        required
        error={state.fieldErrors?.email}
      >
        <Input id="new-email" name="email" type="email" required autoComplete="off" />
      </FormField>

      <FormField
        htmlFor="new-name"
        label="Nombre"
        required
        error={state.fieldErrors?.full_name}
      >
        <Input id="new-name" name="full_name" required maxLength={120} autoComplete="off" />
      </FormField>

      <FormField
        htmlFor="new-password"
        label="Contraseña temporal"
        required
        hint="Mínimo 8 caracteres. Compártela por WhatsApp."
        error={state.fieldErrors?.password}
      >
        <Input
          id="new-password"
          name="password"
          type="text"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
        />
      </FormField>

      <FormField htmlFor="new-role" label="Rol" error={state.fieldErrors?.role}>
        <Select name="role" defaultValue="cliente">
          <SelectTrigger id="new-role" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map((role) => (
              <SelectItem key={role} value={role}>
                {roleLabels[role]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:flex-wrap sm:items-center">
        <Button type="submit" loading={pending} className="w-full sm:w-auto">
          {pending ? "Creando..." : "Crear usuario"}
        </Button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

function RoleForm({ user }: { user: ManagedUser }) {
  const [state, formAction, pending] = useActionState(updateUserRoleAction, initialUserState);

  return (
    <form action={formAction} className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
      <input type="hidden" name="userId" value={user.id} />
      <Select name="role" defaultValue={user.role}>
        <SelectTrigger className="w-full sm:w-36" aria-label={`Rol de ${user.fullName}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {roleOptions.map((role) => (
            <SelectItem key={role} value={role}>
              {roleLabels[role]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" size="sm" variant="outline" loading={pending} className="w-full sm:w-auto">
        {pending ? "Guardando..." : "Guardar rol"}
      </Button>
      <Feedback state={state} />
    </form>
  );
}

function LinkClientForm({
  user,
  clients,
}: {
  user: ManagedUser;
  clients: ClientOption[];
}) {
  const [state, formAction, pending] = useActionState(linkClientUserAction, initialUserState);
  const defaultClientId = pickDefaultClientId(
    clients,
    user.linkedClients.map((client) => client.id),
  );
  const [selectedClientId, setSelectedClientId] = useState(defaultClientId);

  if (clients.length === 0) {
    return <p className="text-xs text-admin-muted">No hay clientes registrados.</p>;
  }

  return (
    <form action={formAction} className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
      <input type="hidden" name="userId" value={user.id} />
      <input type="hidden" name="clientId" value={selectedClientId} />
      <Select value={selectedClientId} onValueChange={setSelectedClientId}>
        <SelectTrigger
          className="w-full sm:w-56"
          aria-label={`Cliente asignado a ${user.fullName}`}
        >
          <SelectValue placeholder="Selecciona un cliente" />
        </SelectTrigger>
        <SelectContent>
          {clients.map((client) => (
            <SelectItem key={client.id} value={client.id}>
              {client.name} · {client.eventCount} {client.eventCount === 1 ? "evento" : "eventos"}
              {isDemoClientName(client.name) ? " (demo)" : ""}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" size="sm" variant="outline" loading={pending} className="w-full sm:w-auto">
        {pending
          ? "Asignando..."
          : user.linkedClients.length > 0
            ? "Cambiar cliente"
            : "Asignar cliente"}
      </Button>
      <Feedback state={state} />
    </form>
  );
}

function DeleteUserForm({ user }: { user: ManagedUser }) {
  const [state, formAction, pending] = useActionState(deleteUserAction, initialUserState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`¿Eliminar a ${user.email}? Esta acción no se puede deshacer.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="userId" value={user.id} />
      <Button
        type="submit"
        size="sm"
        variant="destructive"
        loading={pending}
        className="w-full sm:w-auto"
      >
        {pending ? "Eliminando..." : "Eliminar"}
      </Button>
      <Feedback state={state} />
    </form>
  );
}

export function UsersManager({ users, clients, currentUserId }: UsersManagerProps) {
  return (
    <div className="space-y-6">
      <SectionCard
        eyebrow="Nuevo acceso"
        title="Crear usuario"
        description="El usuario entra con este correo y contraseña temporal. Después puede cambiarla desde “Olvidé mi contraseña”."
      >
        <CreateUserForm />
      </SectionCard>

      <SectionCard
        eyebrow="Equipo y clientes"
        title={`Usuarios (${users.length})`}
        description="Asigna roles o vincula un cliente con sus eventos. Al cambiar de cliente se retira el acceso anterior."
        bodyClassName="space-y-4"
      >
        {users.length === 0 ? (
          <p className="text-sm text-admin-muted">Aún no hay usuarios.</p>
        ) : (
          <ul className="space-y-3">
            {users.map((user) => {
              const isSelf = user.id === currentUserId;
              const linkedKey = user.linkedClients.map((client) => client.id).join(",");
              return (
                <li
                  key={user.id}
                  className="rounded-2xl border border-admin-border/75 bg-white p-4 shadow-[0_1px_2px_rgba(23,32,26,0.025)] sm:p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-admin-bg text-admin-muted">
                        {user.role === "admin" ? (
                          <ShieldCheck className="h-5 w-5" />
                        ) : user.role === "staff" ? (
                          <BadgeCheck className="h-5 w-5" />
                        ) : (
                          <UserRound className="h-5 w-5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-admin-ink">
                          <span className="truncate">{user.fullName}</span>
                          {isSelf ? (
                            <span className="rounded-full bg-sage-dark/10 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide text-sage-dark">
                              Tú
                            </span>
                          ) : null}
                        </p>
                        <p className="truncate text-xs text-admin-muted">{user.email}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[0.7rem] text-admin-muted">
                          <span className="rounded-full bg-admin-bg px-2 py-0.5">
                            {user.eventCount} evento(s)
                          </span>
                          {user.linkedClients.length > 0 ? (
                            <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-sage-dark/[0.08] px-2 py-0.5 text-sage-dark">
                              <Building2 className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                {user.linkedClients.map((client) => client.name).join(", ")}
                              </span>
                            </span>
                          ) : (
                            <span className="rounded-full bg-admin-bg px-2 py-0.5">Sin cliente</span>
                          )}
                        </div>
                      </div>
                    </div>
                    {!isSelf ? <DeleteUserForm user={user} /> : null}
                  </div>

                  <div className="mt-4 flex flex-col gap-3 border-t border-admin-border/60 pt-4 lg:flex-row lg:flex-wrap lg:items-start">
                    <div className="flex w-full flex-col gap-1.5 lg:w-auto">
                      <span className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-admin-muted">
                        <KeyRound className="h-3 w-3" />
                        Rol
                      </span>
                      <RoleForm user={user} />
                    </div>
                    <div className="flex w-full flex-col gap-1.5 border-t border-admin-border/50 pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-admin-muted">
                        Cliente asignado
                      </span>
                      <LinkClientForm
                        key={`${user.id}-${linkedKey}-${clients.map((client) => client.id).join(",")}`}
                        user={user}
                        clients={clients}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
