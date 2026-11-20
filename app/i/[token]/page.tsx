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
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  const title = `${names} · ${event.title}`;
  const description = `Acompáñanos a celebrar ${event.title}.`;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "es_MX",
      siteName: "Invitaciones",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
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
