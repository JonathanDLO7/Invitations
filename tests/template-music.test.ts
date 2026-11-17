import { describe, expect, it } from "vitest";
import { getEventCopy } from "@/lib/templates/event-copy";
import { isYouTubeUrl } from "@/lib/templates/music";
import { weddingConfigSchema } from "@/lib/templates/wedding-classic/schema";

describe("getEventCopy", () => {
  it("devuelve textos de boda", () => {
    const copy = getEventCopy("wedding");
    expect(copy.eyebrow).toBe("Nuestra boda");
    expect(copy.locationTitle).toBe("Ceremonia y festejo");
  });

  it("devuelve textos genéricos para eventos desconocidos", () => {
    const copy = getEventCopy("otro");
    expect(copy.eyebrow).toBe("Nuestra celebración");
    expect(copy.locationTitle).toBe("Ubicaciones");
  });
});

describe("música de la plantilla", () => {
  const base = {
    couple: { firstName: "Xitlalic", secondName: "", tagline: "¡Celebremos!" },
    hero: { city: "Cd. Juárez" },
  };

  it("exige URL cuando la música está activa", () => {
    const result = weddingConfigSchema.safeParse({
      ...base,
      music: { enabled: true },
    });
    expect(result.success).toBe(false);
  });

  it("acepta una URL https cuando la música está activa", () => {
    const result = weddingConfigSchema.safeParse({
      ...base,
      music: { enabled: true, url: "https://example.com/cancion.mp3" },
    });
    expect(result.success).toBe(true);
  });
});

describe("isYouTubeUrl", () => {
  it("detecta links de YouTube y youtu.be", () => {
    expect(isYouTubeUrl("https://www.youtube.com/watch?v=abc")).toBe(true);
    expect(isYouTubeUrl("https://youtu.be/abc")).toBe(true);
    expect(isYouTubeUrl("https://music.youtube.com/watch?v=abc")).toBe(true);
  });

  it("no marca enlaces directos de audio", () => {
    expect(isYouTubeUrl("https://example.com/cancion.mp3")).toBe(false);
    expect(isYouTubeUrl("")).toBe(false);
    expect(isYouTubeUrl(undefined)).toBe(false);
  });
});
