import { describe, expect, it } from "vitest";
import {
  champagnePalette,
  contrastRatio,
  defaultPalette,
  paletteToCssVars,
  palettePresets,
} from "@/lib/templates/wedding-classic/palette";
import { weddingConfigSchema } from "@/lib/templates/wedding-classic/schema";

describe("paletteToCssVars", () => {
  it("mapea los roles a las variables de Tailwind", () => {
    expect(paletteToCssVars(champagnePalette)).toEqual({
      "--color-ivory": champagnePalette.background,
      "--color-cream": champagnePalette.cream,
      "--color-sand": champagnePalette.soft,
      "--color-sage": champagnePalette.accent,
      "--color-sage-dark": champagnePalette.accentDark,
      "--color-gold": champagnePalette.gold,
      "--color-ink": champagnePalette.ink,
      "--color-muted": champagnePalette.muted,
    });
  });
});

describe("paleta champagne", () => {
  it("incluye el preset", () => {
    expect(palettePresets.some((preset) => preset.key === "champagne")).toBe(true);
  });

  it("mantiene contraste AA en textos", () => {
    expect(contrastRatio(champagnePalette.accent, champagnePalette.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(champagnePalette.ink, champagnePalette.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(champagnePalette.muted, champagnePalette.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(champagnePalette.gold, champagnePalette.accentDark)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("weddingConfigSchema", () => {
  it("aplica la paleta y la apertura por defecto", () => {
    const config = weddingConfigSchema.parse({
      couple: { firstName: "Jonathan", secondName: "Xitlalic" },
      hero: { city: "Cd. Juárez" },
    });

    expect(config.palette).toEqual(defaultPalette);
    expect(config.intro.enabled).toBe(false);
    expect(config.intro.prompt).toContain("Toca");
  });

  it("rechaza colores inválidos", () => {
    const result = weddingConfigSchema.safeParse({
      couple: { firstName: "A", secondName: "B" },
      hero: { city: "X" },
      palette: { ...defaultPalette, accent: "rojo" },
    });

    expect(result.success).toBe(false);
  });
});
