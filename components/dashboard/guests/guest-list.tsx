import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RsvpStatusBadge } from "@/components/dashboard/status-badge";

export type GuestListRow = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  group_id: string | null;
  passes_granted: number;
  passes_confirmed: number;
  rsvp_status: "pending" | "confirmed" | "declined";
  token_hint: string;
  table_name: string | null;
};

export function GuestList({
  guests,
  groupNames,
  basePath,
}: {
  guests: GuestListRow[];
  groupNames: Map<string, string>;
  basePath: string;
}) {
  return (
    <>
      <ul className="divide-y divide-admin-border/70 md:hidden">
        {guests.map((guest) => {
          const detailHref = `${basePath}/${guest.id}`;
          return (
            <li key={guest.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={detailHref}
                    className="block truncate text-base font-semibold tracking-tight text-admin-ink hover:text-sage-dark"
                  >
                    {guest.full_name}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-admin-muted">
                    {guest.email ?? guest.phone ?? "Sin contacto"}
                  </p>
                </div>
                <RsvpStatusBadge status={guest.rsvp_status} className="shrink-0" />
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-admin-bg/75 p-3 text-xs">
                <div className="min-w-0">
                  <dt className="text-[0.65rem] font-medium uppercase tracking-wide text-admin-muted">
                    Grupo / mesa
                  </dt>
                  <dd className="mt-1 truncate text-admin-ink">
                    {guest.group_id ? groupNames.get(guest.group_id) ?? "Grupo" : "Sin grupo"}
                  </dd>
                  <dd className="truncate text-admin-muted">{guest.table_name ?? "Sin mesa"}</dd>
                </div>
                <div>
                  <dt className="text-[0.65rem] font-medium uppercase tracking-wide text-admin-muted">
                    Pases
                  </dt>
                  <dd className="mt-1 font-medium text-admin-ink tabular-nums">
                    {guest.passes_confirmed} / {guest.passes_granted}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.65rem] font-medium uppercase tracking-wide text-admin-muted">
                    Link
                  </dt>
                  <dd className="mt-1 text-admin-muted">…{guest.token_hint}</dd>
                </div>
              </dl>

              <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                <Link href={detailHref}>Ver invitado</Link>
              </Button>
            </li>
          );
        })}
      </ul>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invitado</TableHead>
              <TableHead>Grupo / mesa</TableHead>
              <TableHead>Pases</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Link</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {guests.map((guest) => (
              <TableRow key={guest.id}>
                <TableCell>
                  <Link
                    href={`${basePath}/${guest.id}`}
                    className="font-semibold tracking-tight text-admin-ink hover:text-sage-dark"
                  >
                    {guest.full_name}
                  </Link>
                  <p className="text-xs text-admin-muted">
                    {guest.email ?? guest.phone ?? "Sin contacto"}
                  </p>
                </TableCell>
                <TableCell className="text-sm text-admin-muted">
                  <p>{guest.group_id ? groupNames.get(guest.group_id) ?? "Grupo" : "Sin grupo"}</p>
                  <p>{guest.table_name ?? "Sin mesa"}</p>
                </TableCell>
                <TableCell className="text-sm text-admin-ink tabular-nums">
                  {guest.passes_confirmed} / {guest.passes_granted}
                </TableCell>
                <TableCell>
                  <RsvpStatusBadge status={guest.rsvp_status} />
                </TableCell>
                <TableCell className="text-xs text-admin-muted">…{guest.token_hint}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`${basePath}/${guest.id}`}>Ver</Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
