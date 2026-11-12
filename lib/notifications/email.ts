import { Resend } from "resend";

export function isEmailDryRun() {
  return (
    process.env.NOTIFICATIONS_DRY_RUN === "true" ||
    !process.env.RESEND_API_KEY ||
    !process.env.EMAIL_FROM
  );
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (isEmailDryRun()) {
    return { status: "dry_run" as const, providerId: null };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "",
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { status: "sent" as const, providerId: data?.id ?? null };
}
