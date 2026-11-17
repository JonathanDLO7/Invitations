import { WeddingInvitation } from "./wedding-classic/Invitation";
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
} as const;

export type TemplateKey = keyof typeof templateRegistry;
