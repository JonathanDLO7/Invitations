import { describe, expect, it } from "vitest";
import {
  createDefaultWeddingConfig,
  splitHostNames,
} from "@/lib/templates/wedding-classic/defaults";

describe("splitHostNames", () => {
  it("separa nombres unidos por 'y'", () => {
    expect(splitHostNames("Jonathan y Xitlalic")).toEqual(["Jonathan", "Xitlalic"]);
  });

  it("separa nombres unidos por '&'", () => {
    expect(splitHostNames("Ana & Luis")).toEqual(["Ana", "Luis"]);
  });

  it("mantiene un solo nombre", () => {
    expect(splitHostNames("Xitlalic")).toEqual(["Xitlalic", ""]);
  });
});

describe("createDefaultWeddingConfig", () => {
  it("genera una configuración válida con valores por defecto", () => {
    const config = createDefaultWeddingConfig("Jonathan y Xitlalic", "Cd. Juárez");
    expect(config.couple.firstName).toBe("Jonathan");
    expect(config.couple.secondName).toBe("Xitlalic");
    expect(config.couple.monogram).toBe("J & X");
    expect(config.couple.monogramStyle).toBe("classic");
    expect(config.hero.city).toBe("Cd. Juárez");
    expect(config.hero.eyebrow).toBe("Nuestra boda");
    expect(config.verse.reference).toBe("1 Corintios 13:4-7");
    expect(config.galleryLayout).toBe("carousel");
    expect(config.sections.verse).toBe(true);
    expect(config.sections.rsvp).toBe(true);
    expect(config.gallery).toEqual([]);
  });

  it("adapta el texto para XV años y un solo festejado", () => {
    const config = createDefaultWeddingConfig("Xitlalic", "Cd. Juárez", "quince");
    expect(config.couple.firstName).toBe("Xitlalic");
    expect(config.couple.secondName).toBe("");
    expect(config.couple.monogram).toBe("X");
    expect(config.couple.monogramStyle).toBe("classic");
    expect(config.hero.eyebrow).toBe("Mis XV años");
    expect(config.couple.tagline).toBe("¡Celebremos mis XV!");
  });
});
