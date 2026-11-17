export const monogramStyles = ["classic", "botanical", "stacked"] as const;

export type MonogramStyle = (typeof monogramStyles)[number];

export const monogramStyleLabels: Record<MonogramStyle, string> = {
  classic: "Clásico",
  botanical: "Botánico",
  stacked: "Apilado",
};

export type ParsedMonogram =
  | { kind: "pair"; left: string; right: string }
  | { kind: "single"; text: string };

export function parseMonogram(value: string): ParsedMonogram {
  const text = value.trim();
  const match = text.match(/^(.+?)\s*(?:&|\+|\by\b)\s*(.+)$/i);

  if (match) {
    return { kind: "pair", left: match[1].trim(), right: match[2].trim() };
  }

  return { kind: "single", text };
}

export function resolveMonogram(couple: {
  firstName: string;
  secondName?: string;
  monogram?: string;
}): string {
  const custom = couple.monogram?.trim();
  if (custom) return custom;

  const first = couple.firstName.trim();
  const second = couple.secondName?.trim();

  if (!first) {
    return second ? second.charAt(0) : "&";
  }

  if (second) {
    return `${first.charAt(0)} & ${second.charAt(0)}`;
  }

  return first.charAt(0);
}
