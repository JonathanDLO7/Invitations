import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const eventStatusLabels = {
  draft: "Borrador",
  active: "Activo",
  closed: "Cerrado",
} as const;

export type EventStatus = keyof typeof eventStatusLabels;

const styles: Record<EventStatus, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  draft: "border-slate-200 bg-slate-100 text-slate-600",
  closed: "border-rose-200 bg-rose-50 text-rose-700",
};

export function EventStatusBadge({
  status,
  className,
}: {
  status: EventStatus;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", styles[status], className)}>
      {eventStatusLabels[status]}
    </Badge>
  );
}

export const rsvpStatusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  declined: "Declinado",
} as const;

const rsvpStyles = {
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  declined: "border-rose-200 bg-rose-50 text-rose-700",
} as const;

export function RsvpStatusBadge({
  status,
  className,
}: {
  status: keyof typeof rsvpStatusLabels;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("font-medium", rsvpStyles[status], className)}>
      {rsvpStatusLabels[status]}
    </Badge>
  );
}
