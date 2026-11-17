export function formatEventDate(iso: string, timezone: string) {
  const date = new Date(iso);
  return {
    weekday: new Intl.DateTimeFormat("es-MX", { weekday: "long", timeZone: timezone }).format(date),
    day: new Intl.DateTimeFormat("es-MX", { day: "2-digit", timeZone: timezone }).format(date),
    month: new Intl.DateTimeFormat("es-MX", { month: "long", timeZone: timezone }).format(date),
    year: new Intl.DateTimeFormat("es-MX", { year: "numeric", timeZone: timezone }).format(date),
    time: new Intl.DateTimeFormat("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    }).format(date),
  };
}

export function formatTime(iso: string, timezone: string) {
  return new Intl.DateTimeFormat("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone,
  }).format(new Date(iso));
}

export function formatShortDate(iso: string, timezone: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: timezone,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string, timezone: string) {
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(iso));
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
