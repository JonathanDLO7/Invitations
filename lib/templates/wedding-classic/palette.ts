import { z } from "zod";

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Usa un color hex de 6 dígitos");

export const paletteSchema = z.object({
  background: hexColor,
  cream: hexColor,
  soft: hexColor,
  accent: hexColor,
  accentDark: hexColor,
  gold: hexColor,
  ink: hexColor,
  muted: hexColor,
});

export type Palette = z.infer<typeof paletteSchema>;

export const defaultPalette: Palette = {
  background: "#f9f5ec",
  cream: "#fffdf8",
  soft: "#efe5d5",
  accent: "#7d8768",
  accentDark: "#47513f",
  gold: "#b08d57",
  ink: "#2e2a25",
  muted: "#7b7268",
};

export const champagnePalette: Palette = {
  background: "#f9f5ec",
  cream: "#fffcf6",
  soft: "#efe2cf",
  accent: "#7a5c3e",
  accentDark: "#4a392b",
  gold: "#c2a878",
  ink: "#3a2d24",
  muted: "#756353",
};

export const palettePresets = [
  { key: "default", name: "Actual", palette: defaultPalette },
  { key: "champagne", name: "Champagne", palette: champagnePalette },
] as const;

export const paletteRoles = [
  {
    key: "background",
    label: "Fondo",
    description: "Fondo general de la invitación.",
  },
  {
    key: "cream",
    label: "Superficie",
    description: "Tarjetas y bloques claros.",
  },
  {
    key: "soft",
    label: "Banda suave",
    description: "Secciones y detalles con contraste ligero.",
  },
  {
    key: "accent",
    label: "Acento",
    description: "Etiquetas, textos pequeños y bordes.",
  },
  {
    key: "accentDark",
    label: "Acento oscuro",
    description: "Fondo de la cuenta regresiva y el pie.",
  },
  {
    key: "gold",
    label: "Dorado",
    description: "Ornamentos, iconos y detalles decorativos.",
  },
  {
    key: "ink",
    label: "Texto principal",
    description: "Títulos y texto principal.",
  },
  {
    key: "muted",
    label: "Texto secundario",
    description: "Descripciones y texto de apoyo.",
  },
] as const satisfies ReadonlyArray<{
  key: keyof Palette;
  label: string;
  description: string;
}>;

export function palettesEqual(a: Palette, b: Palette) {
  return (Object.keys(a) as Array<keyof Palette>).every((key) => a[key] === b[key]);
}

export function paletteToCssVars(palette: Palette): Record<string, string> {
  return {
    "--color-ivory": palette.background,
    "--color-cream": palette.cream,
    "--color-sand": palette.soft,
    "--color-sage": palette.accent,
    "--color-sage-dark": palette.accentDark,
    "--color-gold": palette.gold,
    "--color-ink": palette.ink,
    "--color-muted": palette.muted,
  };
}

function luminance(hex: string) {
  const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = channels.map((value) =>
    value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(foreground: string, background: string) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
