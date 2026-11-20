import { describe, expect, it } from "vitest";
import {
  contentSectionKeys,
  resolveSectionTones,
  type ContentSectionKey,
} from "@/lib/templates/wedding-classic/section-tones";

function hasNoAdjacentDuplicate(
  keys: readonly ContentSectionKey[],
  tones: Record<ContentSectionKey, string>,
) {
  return keys.every((key, index) => {
    if (index === 0) return true;
    return tones[key] !== tones[keys[index - 1]];
  });
}

describe("resolveSectionTones", () => {
  it("mantiene la secuencia actual con todas las secciones visibles", () => {
    const tones = resolveSectionTones(contentSectionKeys);

    expect(contentSectionKeys.map((key) => tones[key])).toEqual([
      "dark",
      "base",
      "soft",
      "cream",
      "base",
      "soft",
      "base",
      "cream",
      "soft",
    ]);
  });

  it("recalcula los tonos cuando falta una sección", () => {
    const keys = contentSectionKeys.filter((key) => key !== "gallery");
    const tones = resolveSectionTones(keys);

    expect(hasNoAdjacentDuplicate(keys, tones)).toBe(true);
  });

  it("nunca deja dos secciones visibles con el mismo tono", () => {
    for (let mask = 0; mask < 1 << contentSectionKeys.length; mask += 1) {
      const keys = contentSectionKeys.filter((_, index) => mask & (1 << index));
      const tones = resolveSectionTones(keys);

      expect(hasNoAdjacentDuplicate(keys, tones)).toBe(true);
    }
  });
});
