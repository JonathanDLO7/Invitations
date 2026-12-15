import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { mapInvitationPayload } from "@/lib/guests/invitation";
import { isDeadlinePassed } from "@/lib/guests/rules";
import { TemplateInvitation } from "@/lib/templates/renderer";
import { getClientIp, publicRateLimits, rateLimit } from "@/lib/security/rate-limit";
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
  const headerList = await headers();
  const ip = getClientIp(headerList);
  const limit = await rateLimit({
    key: `inv:${ip}`,
    ...publicRateLimits.invitation,
  });

  if (!limit.success) {
    return (
      <main className="flex min-h-[100svh] items-center justify-center bg-cream px-6 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-3xl text-ink">Demasiadas solicitudes</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Espera unos minutos e intenta abrir tu invitación de nuevo.
          </p>
        </div>
      </main>
    );
  }

  const payload = await getPublicInvitation(token);

  if (!payload) {
    notFound();
  }

  const { event, guest, config } = mapInvitationPayload(payload);
  const action = submitRsvpAction.bind(null, token);

  return (
    <TemplateInvitation
      templateKey={payload.event.template_key}
      event={event}
      guest={guest}
      config={config}
      token={token}
      rsvpAction={action}
      deadlinePassed={isDeadlinePassed(event.rsvpDeadline)}
    />
  );
}
