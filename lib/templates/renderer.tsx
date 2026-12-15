import { templateRegistry, type TemplateKey } from "./index";
import { WeddingInvitation } from "./wedding-classic/Invitation";
import type { TemplateInvitationProps } from "./types";

type TemplateInvitationComponentProps = TemplateInvitationProps & {
  templateKey?: string | null;
};

export function TemplateInvitation({
  templateKey,
  ...props
}: TemplateInvitationComponentProps) {
  const registered =
    templateKey && templateKey in templateRegistry
      ? templateRegistry[templateKey as TemplateKey]
      : null;
  const Component = registered?.component ?? WeddingInvitation;

  return <Component {...props} />;
}
