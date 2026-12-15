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

export const beigePalette: Palette = {
  background: "#f6efe3",
  cream: "#fffaf2",
  soft: "#eddfcc",
  accent: "#7a5c3e",
  accentDark: "#5e4a38",
  gold: "#e0c79a",
  ink: "#463729",
  muted: "#74614e",
};

export const winePalette: Palette = {
  background: "#f7f0ea",
  cream: "#fffaf6",
  soft: "#ecdcd8",
  accent: "#7a2e3a",
  accentDark: "#4e1f28",
  gold: "#c2a878",
  ink: "#3a2428",
  muted: "#7a6266",
};

export const verdePalette: Palette = {
  background: "#f2f2e9",
  cream: "#fdfbf5",
  soft: "#e2e6d6",
  accent: "#5f6f4f",
  accentDark: "#46523b",
  gold: "#d6c08c",
  ink: "#2f332b",
  muted: "#656b5b",
};

export const xvRosaPalette: Palette = {
  background: "#fdf1f3",
  cream: "#fffafb",
  soft: "#f6dde3",
  accent: "#a63f5a",
  accentDark: "#5c1f2e",
  gold: "#c79a4b",
  ink: "#3a2229",
  muted: "#7a5c64",
};

export const xvLilaPalette: Palette = {
  background: "#f6f1fb",
  cream: "#fdfbff",
  soft: "#e7ddf3",
  accent: "#6b4a9c",
  accentDark: "#3d2a5c",
  gold: "#c9a24b",
  ink: "#2f2438",
  muted: "#6a5b78",
};

export const palettePresets = [
  { key: "default", name: "Actual", palette: defaultPalette },
  { key: "champagne", name: "Champagne", palette: champagnePalette },
  { key: "beige", name: "Beige suave", palette: beigePalette },
  { key: "wine", name: "Wine", palette: winePalette },
  { key: "verde", name: "Verde", palette: verdePalette },
  { key: "xv-rosa", name: "XV Rosa", palette: xvRosaPalette },
  { key: "xv-lila", name: "XV Lila", palette: xvLilaPalette },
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

export type PalettePresetOption = {
  id: string;
  name: string;
  palette: Palette;
  builtin: boolean;
};

export type ToneSurfaces = {
  base: string;
  cream: string;
  soft: string;
  tint: string;
  dark: string;
};

export function mixHex(from: string, to: string, weight: number) {
  const ratio = Math.min(1, Math.max(0, weight));
  const channels = (hex: string) =>
    [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  const fromChannels = channels(from);
  const toChannels = channels(to);

  return `#${fromChannels
    .map((channel, index) =>
      Math.round(channel * (1 - ratio) + toChannels[index] * ratio),
    )
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

export function toneSurfaces(palette: Palette): ToneSurfaces {
  return {
    base: palette.background,
    cream: palette.cream,
    soft: palette.soft,
    tint: mixHex(palette.background, palette.accentDark, 0.2),
    dark: palette.accentDark,
  };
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
    "--tone-tint": toneSurfaces(palette).tint,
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
