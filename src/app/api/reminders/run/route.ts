import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  sendReminderViaResend,
  type DueReminderPayload,
} from "@/lib/reminder-email";

export const runtime = "nodejs";

function createServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for the reminder cron runner."
    );
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function isAuthorizedCronRequest(request: Request): boolean {
  const secret = process.env.REMINDER_CRON_SECRET;
  if (!secret) return false;

  const authHeader = request.headers.get("authorization") ?? "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const customHeader = (request.headers.get("x-cron-secret") ?? "").trim();

  return bearer === secret || customHeader === secret;
}

export async function POST(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createServiceRoleClient();

    const { data: claimedRows, error: claimError } = await supabase.rpc(
      "claim_due_email_reminders",
      {
        p_batch_size: 25,
        p_max_attempts: 3,
      }
    );

    if (claimError) {
      console.error("Failed to claim due reminders:", claimError.message);
      return NextResponse.json(
        { error: "Failed to claim due reminders" },
        { status: 500 }
      );
    }

    const dueList = (claimedRows ?? []) as DueReminderPayload[];
    let sentCount = 0;
    let testSkippedCount = 0;
    let failedCount = 0;

    for (const reminder of dueList) {
      // Double-check trip has not already begun before dispatching
      if (new Date(reminder.trip_date).getTime() <= Date.now()) {
        await supabase
          .from("email_reminders")
          .update({
            status: "cancelled",
            last_error: "Trip already began before reminder could be sent.",
          })
          .eq("id", reminder.reminder_id);
        continue;
      }

      const outcome = await sendReminderViaResend(reminder);

      if (outcome.status === "sent") {
        sentCount += 1;
        await supabase
          .from("email_reminders")
          .update({
            status: "sent",
            sent_at: new Date().toISOString(),
            resend_message_id: outcome.resendMessageId ?? null,
            last_error: null,
          })
          .eq("id", reminder.reminder_id);
      } else if (outcome.status === "test_skipped") {
        // In test mode, keep status as 'pending' so you can test real sending later
        // without marking test runs as delivered in production
        testSkippedCount += 1;
        await supabase
          .from("email_reminders")
          .update({
            status: "pending",
            last_error: null,
          })
          .eq("id", reminder.reminder_id);
      } else {
        failedCount += 1;
        await supabase
          .from("email_reminders")
          .update({
            status: "failed",
            last_error: outcome.errorMessage ?? "Delivery failed",
          })
          .eq("id", reminder.reminder_id);
      }
    }

    return NextResponse.json({
      claimed: dueList.length,
      sent: sentCount,
      testSkipped: testSkippedCount,
      failed: failedCount,
    });
  } catch (err) {
    console.error("Reminder scheduler error:", err);
    return NextResponse.json(
      { error: "Internal scheduler error" },
      { status: 500 }
    );
  }
}