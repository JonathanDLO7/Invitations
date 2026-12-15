import { templateRegistry, type TemplateKey } from "./index";

export type TemplatePreviewKind = "classic" | "modern" | "editorial";

export type TemplateCatalogEntry = {
  key: TemplateKey;
  name: string;
  description: string;
  tagline: string;
  highlights: readonly string[];
  recommendedFor: string;
  swatches: readonly string[];
  preview: TemplatePreviewKind;
};

type TemplateCatalogMeta = Omit<TemplateCatalogEntry, "key" | "name" | "description">;

const catalogMeta: Record<TemplateKey, TemplateCatalogMeta> = {
  "wedding-classic": {
    tagline: "Elegancia botánica y ceremonial",
    highlights: [
      "Arcos botánicos, ornamentos y sello de cera",
      "Tipografía serif con sobre de apertura animado",
      "Ideal para bodas, XV años y celebraciones clásicas",
    ],
    recommendedFor: "Bodas y XV años",
    swatches: ["#f9f5ec", "#7d8768", "#b08d57", "#47513f"],
    preview: "classic",
  },
  "event-generic": {
    tagline: "Limpia, luminosa y contemporánea",
    highlights: [
      "Hero dividido con fotografía protagonista",
      "Bloques de color y títulos alineados a la izquierda",
      "Funciona para cualquier tipo de evento",
    ],
    recommendedFor: "XV años, cumpleaños y eventos modernos",
    swatches: ["#fffdf8", "#e7dde3", "#a63f5a", "#3a2229"],
    preview: "modern",
  },
  editorial: {
    tagline: "Composición de revista, premium y fotográfica",
    highlights: [
      "Hero editorial con marco fotográfico superpuesto",
      "Secciones propias con jerarquía tipográfica fina",
      "Ideal para eventos que buscan una presencia premium",
    ],
    recommendedFor: "Bodas y celebraciones premium",
    swatches: ["#f9f5ec", "#b08d57", "#46533f", "#2e2a25"],
    preview: "editorial",
  },
};

export function isTemplateKey(value: string | null | undefined): value is TemplateKey {
  return Boolean(value) && Object.prototype.hasOwnProperty.call(templateRegistry, value as string);
}

export function listTemplateCatalog(): TemplateCatalogEntry[] {
  return (Object.keys(templateRegistry) as TemplateKey[]).map((key) => {
    const template = templateRegistry[key];
    return {
      key,
      name: template.name,
      description: template.description,
      ...catalogMeta[key],
    };
  });
}

export function getTemplateCatalogEntry(
  key: string | null | undefined,
): TemplateCatalogEntry | null {
  if (!isTemplateKey(key)) return null;
  const template = templateRegistry[key];
  return {
    key,
    name: template.name,
    description: template.description,
    ...catalogMeta[key],
  };
}

export function getTemplateLabel(key: string | null | undefined): string {
  return getTemplateCatalogEntry(key)?.name ?? "Clásica";
}
