"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  computePresetReminderUtc,
  zonedLocalToUtcDate,
  type ReminderPreset,
} from "@/lib/reminder-schedule";

export interface ReminderActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getMemberAndTrip(tripId: string) {
  if (!UUID_REGEX.test(tripId)) {
    return { error: "Invalid trip identifier." as const };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to manage reminders." as const };
  }

  const [{ data: member }, { data: trip }] = await Promise.all([
    supabase
      .from("trip_members")
      .select("id, user_id, display_name, role")
      .eq("trip_id", tripId)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("trips")
      .select("id, trip_date, timezone")
      .eq("id", tripId)
      .maybeSingle(),
  ]);

  if (!member) {
    return {
      error: "Only trip members can schedule email reminders for this trip.",
    };
  }

  if (!trip) {
    return { error: "Trip not found." as const };
  }

  return { supabase, user, member, trip };
}

export async function saveTripReminderAction(
  tripId: string,
  _prevState: ReminderActionState,
  formData: FormData
): Promise<ReminderActionState> {
  const ctx = await getMemberAndTrip(tripId);
  if ("error" in ctx) {
    return { status: "error", message: ctx.error };
  }

  const nowMs = Date.now();
  const tripMs = new Date(ctx.trip.trip_date).getTime();

  if (Number.isNaN(tripMs) || tripMs <= nowMs) {
    return {
      status: "error",
      message:
        "Reminders cannot be scheduled after a trip has already begun.",
    };
  }

  const rawEmail = String(
    formData.get("recipientEmail") || ctx.user.email || ""
  )
    .trim()
    .toLowerCase();

  if (!rawEmail || !EMAIL_REGEX.test(rawEmail) || rawEmail.length > 254) {
    return {
      status: "error",
      message: "Please enter a valid recipient email address.",
    };
  }

  const presetRaw = String(formData.get("preset") ?? "1_day") as ReminderPreset;
  const validPresets: ReminderPreset[] = [
    "1_day",
    "3_days",
    "1_week",
    "custom",
  ];
  const preset: ReminderPreset = validPresets.includes(presetRaw)
    ? presetRaw
    : "1_day";

  let targetUtc: Date | null = null;

  if (preset === "custom") {
    const customDate = String(formData.get("customDate") ?? "").trim();
    const customTime = String(formData.get("customTime") ?? "").trim();
    targetUtc = zonedLocalToUtcDate(customDate, customTime, ctx.trip.timezone);

    if (!targetUtc) {
      return {
        status: "error",
        message:
          "Choose a valid custom date and time in the trip's timezone.",
      };
    }
  } else {
    targetUtc = computePresetReminderUtc(ctx.trip.trip_date, preset);
    if (!targetUtc) {
      return {
        status: "error",
        message: "Unable to calculate reminder schedule from trip date.",
      };
    }
  }

  if (targetUtc.getTime() <= nowMs) {
    return {
      status: "error",
      message: "Reminder time must be in the future.",
    };
  }

  if (targetUtc.getTime() >= tripMs) {
    return {
      status: "error",
      message: "Reminders must be scheduled before the trip begins.",
    };
  }

  // Check if this participant already has an active ('pending' or 'processing') reminder
  const { data: existingActive } = await ctx.supabase
    .from("email_reminders")
    .select("id, status")
    .eq("trip_id", tripId)
    .eq("participant_id", ctx.member.id)
    .in("status", ["pending", "processing"])
    .maybeSingle();

  if (existingActive?.status === "processing") {
    return {
      status: "error",
      message:
        "Your reminder is currently being processed. Please try again in a moment.",
    };
  }

  if (existingActive) {
    const { error: updateError } = await ctx.supabase
      .from("email_reminders")
      .update({
        recipient_email: rawEmail,
        scheduled_for: targetUtc.toISOString(),
        status: "pending",
        last_error: null,
      })
      .eq("id", existingActive.id)
      .eq("participant_id", ctx.member.id);

    if (updateError) {
      return {
        status: "error",
        message: "Couldn't reschedule your reminder. Please try again.",
      };
    }

    revalidatePath(`/trip/${tripId}`);
    return {
      status: "success",
      message: "Your trip reminder has been rescheduled.",
    };
  }

  const { error: insertError } = await ctx.supabase
    .from("email_reminders")
    .insert({
      trip_id: tripId,
      participant_id: ctx.member.id,
      recipient_email: rawEmail,
      scheduled_for: targetUtc.toISOString(),
      status: "pending",
    });

  if (insertError) {
    if (insertError.code === "23505") {
      return {
        status: "error",
        message:
          "You already have an active reminder for this trip. Reschedule or cancel it below.",
      };
    }
    return {
      status: "error",
      message: "Couldn't schedule your reminder. Please try again.",
    };
  }

  revalidatePath(`/trip/${tripId}`);
  return {
    status: "success",
    message: "Email reminder scheduled.",
  };
}

export async function cancelTripReminderAction(
  tripId: string,
  reminderId: string
): Promise<ReminderActionState> {
  const ctx = await getMemberAndTrip(tripId);
  if ("error" in ctx) {
    return { status: "error", message: ctx.error };
  }

  if (!UUID_REGEX.test(reminderId)) {
    return { status: "error", message: "Invalid reminder identifier." };
  }

  const { error } = await ctx.supabase
    .from("email_reminders")
    .update({ status: "cancelled" })
    .eq("id", reminderId)
    .eq("trip_id", tripId)
    .eq("participant_id", ctx.member.id)
    .in("status", ["pending", "failed"]);

  if (error) {
    return {
      status: "error",
      message: "Couldn't cancel this reminder. Please try again.",
    };
  }

  revalidatePath(`/trip/${tripId}`);
  return {
    status: "success",
    message: "Reminder cancelled.",
  };
}