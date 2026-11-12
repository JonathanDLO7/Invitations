import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export const timezones = [
  { value: "America/Ciudad_Juarez", label: "Ciudad Juárez (Chihuahua)" },
  { value: "America/Mexico_City", label: "Ciudad de México" },
  { value: "America/Monterrey", label: "Monterrey" },
  { value: "America/Chihuahua", label: "Chihuahua" },
  { value: "America/Hermosillo", label: "Hermosillo" },
  { value: "America/Tijuana", label: "Tijuana" },
  { value: "America/Cancun", label: "Cancún" },
  { value: "America/Merida", label: "Mérida" },
  { value: "UTC", label: "UTC" },
] as const;

export function zonedInputToIso(value: string, timezone: string): string | null {
  if (!value) return null;

  const normalized = value.length === 16 ? `${value}:00` : value;
  const date = fromZonedTime(normalized, timezone);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function isoToZonedInput(value: string | null | undefined, timezone: string): string {
  if (!value) return "";
  return formatInTimeZone(new Date(value), timezone, "yyyy-MM-dd'T'HH:mm");
}

export function isTimezone(value: string) {
  return timezones.some((timezone) => timezone.value === value);
}
