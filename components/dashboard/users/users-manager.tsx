"use client";

import { useActionState } from "react";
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
  clients: { id: string; name: string }[];
  currentUserId: string;
};

const initialUserState: UserActionState = { ok: false };

const roleOptions: AppRole[] = ["admin", "staff", "cliente"];

function Feedback({ state }: { state: UserActionState }) {
  if (!state.message) return null;
  return (
    <p className={state.ok ? "text-xs text-sage-dark" : "text-xs text-destructive"}>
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
        <Input id="new-email" name="email" type="email" required className="h-10" />
      </FormField>

      <FormField
        htmlFor="new-name"
        label="Nombre"
        required
        error={state.fieldErrors?.full_name}
      >
        <Input id="new-name" name="full_name" required maxLength={120} className="h-10" />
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
          className="h-10"
        />
      </FormField>

      <FormField htmlFor="new-role" label="Rol" error={state.fieldErrors?.role}>
        <Select name="role" defaultValue="cliente">
          <SelectTrigger id="new-role" className="h-10 w-full">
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

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={pending} className="h-10 px-5">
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
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={user.id} />
      <Select name="role" defaultValue={user.role}>
        <SelectTrigger className="h-9 w-36">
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
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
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
  clients: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(linkClientUserAction, initialUserState);

  if (clients.length === 0) {
    return <p className="text-xs text-admin-muted">No hay clientes registrados.</p>;
  }

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={user.id} />
      <Select name="clientId" defaultValue={clients[0]?.id}>
        <SelectTrigger className="h-9 w-44">
          <SelectValue placeholder="Cliente" />
        </SelectTrigger>
        <SelectContent>
          {clients.map((client) => (
            <SelectItem key={client.id} value={client.id}>
              {client.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "Vinculando..." : "Vincular cliente"}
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
      <Button type="submit" size="sm" variant="destructive" disabled={pending}>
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
        description="Asigna roles o vincula un cliente con sus eventos."
        bodyClassName="space-y-4"
      >
        {users.length === 0 ? (
          <p className="text-sm text-admin-muted">Aún no hay usuarios.</p>
        ) : (
          <ul className="space-y-3">
            {users.map((user) => {
              const isSelf = user.id === currentUserId;
              return (
                <li
                  key={user.id}
                  className="rounded-xl border border-admin-border/70 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-admin-ink">
                        {user.fullName}
                        {isSelf ? (
                          <span className="ml-2 rounded-full bg-sage-dark/10 px-2 py-0.5 text-[0.6rem] uppercase tracking-wide text-sage-dark">
                            Tú
                          </span>
                        ) : null}
                      </p>
                      <p className="truncate text-xs text-admin-muted">{user.email}</p>
                      <p className="mt-1 text-[0.7rem] text-admin-muted">
                        {user.eventCount} evento(s)
                        {user.linkedClients.length > 0
                          ? ` · Cliente: ${user.linkedClients
                              .map((client) => client.name)
                              .join(", ")}`
                          : ""}
                      </p>
                    </div>
                    {!isSelf ? <DeleteUserForm user={user} /> : null}
                  </div>

                  <div className="mt-3 flex flex-col gap-2 border-t border-admin-border/60 pt-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <RoleForm user={user} />
                    <LinkClientForm user={user} clients={clients} />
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
