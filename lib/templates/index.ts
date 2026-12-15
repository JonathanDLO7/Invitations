import { WeddingInvitation } from "./wedding-classic/Invitation";
import { GenericInvitation } from "./event-generic/Invitation";
import { EditorialInvitation } from "./editorial/Invitation";
import { weddingConfigSchema } from "./wedding-classic/schema";

export const templateRegistry = {
  "wedding-classic": {
    key: "wedding-classic",
    name: "Clásica",
    description:
      "Elegante, con arcos botánicos y tipografía serif. Para bodas, XV años y celebraciones.",
    schema: weddingConfigSchema,
    component: WeddingInvitation,
  },
  "event-generic": {
    key: "event-generic",
    name: "Moderna",
    description:
      "Limpia y contemporánea, con hero dividido y acentos de color. Para cualquier tipo de evento.",
    schema: weddingConfigSchema,
    component: GenericInvitation,
  },
  editorial: {
    key: "editorial",
    name: "Editorial",
    description:
      "Nueva versión mejorada: composición de revista, hero fotográfico con marco, tipografía editorial y secciones de alto contraste. Para cualquier evento.",
    schema: weddingConfigSchema,
    component: EditorialInvitation,
  },
} as const;

export type TemplateKey = keyof typeof templateRegistry;
