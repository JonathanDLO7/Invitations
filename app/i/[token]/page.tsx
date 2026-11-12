import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { mapInvitationPayload } from "@/lib/guests/invitation";
import { isDeadlinePassed } from "@/lib/guests/rules";
import { WeddingInvitation } from "@/lib/templates/wedding-classic/Invitation";
import { getPublicInvitation } from "./loader";
import { submitRsvpAction } from "./actions";

type InvitationPageParams = {
  token: string;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<InvitationPageParams>;
}): Promise<Metadata> {
  const { token } = await params;
  const payload = await getPublicInvitation(token);

  if (!payload) {
    return { title: "Invitación no encontrada" };
  }

  const { event, config } = mapInvitationPayload(payload);
  const names = config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;

  return {
    title: `${names} · ${event.title}`,
    description: `Acompáñanos a celebrar ${event.title}.`,
  };
}

export default async function InvitationPage({
  params,
}: {
  params: Promise<InvitationPageParams>;
}) {
  const { token } = await params;
  const payload = await getPublicInvitation(token);

  if (!payload) {
    notFound();
  }

  const { event, guest, config } = mapInvitationPayload(payload);
  const action = submitRsvpAction.bind(null, token);

  return (
    <WeddingInvitation
      event={event}
      guest={guest}
      config={config}
      token={token}
      rsvpAction={action}
      deadlinePassed={isDeadlinePassed(event.rsvpDeadline)}
    />
  );
}
