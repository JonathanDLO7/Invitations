import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  defaultPalette,
  palettePresets,
  toneSurfaces,
  type Palette,
} from "@/lib/templates/wedding-classic/palette";
import {
  contentSectionKeys,
  MIN_SECTION_CONTRAST,
  resolveSectionTones,
  type ContentSectionKey,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";

function assertNoAdjacentDuplicates(
  keys: readonly ContentSectionKey[],
  tones: Record<ContentSectionKey, SectionTone>,
) {
  for (let index = 1; index < keys.length; index += 1) {
    expect(tones[keys[index]]).not.toBe(tones[keys[index - 1]]);
  }
}

function assertMinimumContrast(
  keys: readonly ContentSectionKey[],
  tones: Record<ContentSectionKey, SectionTone>,
  palette: Palette,
) {
  const surfaces = toneSurfaces(palette);

  for (let index = 1; index < keys.length; index += 1) {
    const current = surfaces[tones[keys[index]]];
    const previous = surfaces[tones[keys[index - 1]]];
    expect(contrastRatio(current, previous)).toBeGreaterThanOrEqual(
      MIN_SECTION_CONTRAST,
    );
  }
}

function allMasks() {
  const masks: ContentSectionKey[][] = [];
  for (let mask = 0; mask < 1 << contentSectionKeys.length; mask += 1) {
    masks.push(contentSectionKeys.filter((_, index) => mask & (1 << index)));
  }
  return masks;
}

describe("resolveSectionTones", () => {
  it("mantiene una secuencia con contraste mínimo con todas las secciones", () => {
    const tones = resolveSectionTones(contentSectionKeys);

    expect(contentSectionKeys.map((key) => tones[key])).toEqual([
      "dark",
      "base",
      "soft",
      "cream",
      "soft",
      "base",
      "soft",
      "cream",
      "soft",
    ]);
    assertMinimumContrast(contentSectionKeys, tones, defaultPalette);
  });

  it("recalcula los tonos cuando falta una sección", () => {
    const keys = contentSectionKeys.filter((key) => key !== "gallery");
    const tones = resolveSectionTones(keys);

    assertNoAdjacentDuplicates(keys, tones);
    assertMinimumContrast(keys, tones, defaultPalette);
  });

  it("nunca deja dos secciones visibles con el mismo tono", () => {
    for (const keys of allMasks()) {
      const tones = resolveSectionTones(keys);

      assertNoAdjacentDuplicates(keys, tones);
      assertMinimumContrast(keys, tones, defaultPalette);
    }
  });

  it("mantiene el contraste con todas las paletas", () => {
    for (const preset of palettePresets) {
      const surfaces = toneSurfaces(preset.palette);

      for (const keys of allMasks()) {
        const tones = resolveSectionTones(keys, surfaces);

        assertNoAdjacentDuplicates(keys, tones);
        assertMinimumContrast(keys, tones, preset.palette);
      }
    }
  });

  it("usa el tono tint cuando las superficies claras son iguales", () => {
    const flatPalette: Palette = {
      background: "#f4f0e8",
      cream: "#f4f0e8",
      soft: "#f4f0e8",
      accent: "#6f6a5a",
      accentDark: "#3a352b",
      gold: "#b9a06a",
      ink: "#2f2b24",
      muted: "#6a6458",
    };
    const surfaces = toneSurfaces(flatPalette);
    const tones = resolveSectionTones(contentSectionKeys, surfaces);

    assertNoAdjacentDuplicates(contentSectionKeys, tones);
    assertMinimumContrast(contentSectionKeys, tones, flatPalette);
    expect(Object.values(tones)).toContain("tint");
  });
});
