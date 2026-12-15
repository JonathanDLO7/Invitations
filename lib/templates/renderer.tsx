import { WeddingInvitation } from "./wedding-classic/Invitation";
import { GenericInvitation } from "./event-generic/Invitation";
import type { TemplateInvitationProps } from "./types";

type TemplateInvitationComponentProps = TemplateInvitationProps & {
  templateKey?: string | null;
};

export function TemplateInvitation({
  templateKey,
  ...props
}: TemplateInvitationComponentProps) {
  if (templateKey === "event-generic") {
    return <GenericInvitation {...props} />;
  }

  return <WeddingInvitation {...props} />;
}
