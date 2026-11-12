import { WeddingInvitation } from "./wedding-classic/Invitation";
import { weddingConfigSchema } from "./wedding-classic/schema";

export const templateRegistry = {
  "wedding-classic": {
    key: "wedding-classic",
    name: "Boda clásica",
    description: "Elegante, con arcos botánicos, tipografía serif y secciones configurables.",
    schema: weddingConfigSchema,
    component: WeddingInvitation,
  },
} as const;

export type TemplateKey = keyof typeof templateRegistry;
