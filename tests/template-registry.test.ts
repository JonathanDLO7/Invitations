import { describe, expect, it } from "vitest";
import { templateRegistry } from "@/lib/templates";
import {
  getTemplateCatalogEntry,
  getTemplateLabel,
  isTemplateKey,
  listTemplateCatalog,
} from "@/lib/templates/catalog";
import { createDefaultWeddingConfig } from "@/lib/templates/wedding-classic/defaults";
import { createTemplateDemo } from "@/lib/templates/demo";

describe("template registry", () => {
  it("keeps the existing templates and registers the editorial template", () => {
    expect(Object.keys(templateRegistry)).toEqual([
      "wedding-classic",
      "event-generic",
      "editorial",
    ]);
    expect(templateRegistry.editorial.name).toBe("Editorial");
  });

  it("shares the config schema with classic templates", () => {
    const config = createDefaultWeddingConfig("Jonathan y Xitlalic", "Ciudad Juárez");
    const parsed = templateRegistry.editorial.schema.parse(config);
    expect(parsed.couple.firstName).toBe("Jonathan");
    expect(parsed.couple.secondName).toBe("Xitlalic");
  });
});

describe("template catalog", () => {
  it("covers every registered template with catalog metadata", () => {
    const catalog = listTemplateCatalog();
    expect(catalog.map((entry) => entry.key)).toEqual(Object.keys(templateRegistry));
    for (const entry of catalog) {
      expect(entry.name.length).toBeGreaterThan(0);
      expect(entry.highlights.length).toBeGreaterThanOrEqual(3);
      expect(entry.swatches.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("validates and resolves template keys", () => {
    expect(isTemplateKey("editorial")).toBe(true);
    expect(isTemplateKey("event-generic")).toBe(true);
    expect(isTemplateKey("toString")).toBe(false);
    expect(isTemplateKey("no-existe")).toBe(false);
    expect(getTemplateLabel("editorial")).toBe("Editorial");
    expect(getTemplateLabel("no-existe")).toBe("Clásica");
    expect(getTemplateCatalogEntry("event-generic")?.name).toBe("Moderna");
  });

  it("uses Jonathan y Xitlalic in classic and editorial demos", () => {
    for (const key of ["wedding-classic", "editorial"]) {
      const demo = createTemplateDemo(key);
      expect(demo?.event.eventType).toBe("wedding");
      expect(demo?.config.couple.firstName).toBe("Jonathan");
      expect(demo?.config.couple.secondName).toBe("Xitlalic");
    }
  });

  it("keeps Valeria alone in the Moderna demo", () => {
    const demo = createTemplateDemo("event-generic");
    expect(demo?.event.eventType).toBe("quince");
    expect(demo?.event.title).toBe("XV Años de Valeria");
    expect(demo?.config.couple.firstName).toBe("Valeria");
    expect(demo?.config.couple.secondName).toBe("");
  });
});
