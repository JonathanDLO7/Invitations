import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/events/slug";

describe("slugify", () => {
  it("normaliza acentos y espacios", () => {
    expect(slugify("Boda de Jonathan y Xitlalic")).toBe("boda-de-jonathan-y-xitlalic");
  });

  it("elimina caracteres especiales y guiones sobrantes", () => {
    expect(slugify("  ¡XV Años!  ")).toBe("xv-anos");
  });

  it("devuelve cadena vacía para valores sin letras ni números", () => {
    expect(slugify("¡!¿?")).toBe("");
  });
});
