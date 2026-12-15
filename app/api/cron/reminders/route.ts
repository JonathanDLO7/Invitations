import { NextResponse } from "next/server";
import { enqueueAllRemindersAndProcess } from "@/lib/notifications/queue";
import { reportError } from "@/lib/observability/logger";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || authorization !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const result = await enqueueAllRemindersAndProcess();
    return NextResponse.json(result);
  } catch (error) {
    reportError("cron.reminders", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Error desconocido.",
      },
      { status: 500 },
    );
  }
}
