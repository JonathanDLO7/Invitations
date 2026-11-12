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
    expect(config.hero.city).toBe("Cd. Juárez");
    expect(config.sections.rsvp).toBe(true);
    expect(config.gallery).toEqual([]);
  });
});
