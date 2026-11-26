"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { COMMON_TIMEZONES, COVER_PRESETS } from "@/lib/trip-presets";

export interface CreateTripActionState {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<
    Record<
      | "tripName"
      | "destination"
      | "tripDate"
      | "tripTime"
      | "timezone"
      | "description"
      | "coverSrc",
      string
    >
  >;
}

const VALID_TIMEZONES = new Set(COMMON_TIMEZONES.map((tz) => tz.value));
const VALID_PRESET_SRCS = new Set(COVER_PRESETS.map((preset) => preset.src));

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

function isValidTimeString(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function toZonedIsoString(
  dateStr: string,
  timeStr: string,
  timeZone: string
): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);

  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));

  const tzParts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(utcGuess);

  const partMap = Object.fromEntries(
    tzParts.map((part) => [part.type, part.value])
  );
  const zonedAsUtc = Date.UTC(
    Number(partMap.year),
    Number(partMap.month) - 1,
    Number(partMap.day),
    Number(partMap.hour === "24" ? "0" : partMap.hour),
    Number(partMap.minute),
    Number(partMap.second)
  );

  const offsetMs = zonedAsUtc - utcGuess.getTime();
  return new Date(utcGuess.getTime() - offsetMs).toISOString();
}

export async function createTripAction(
  _prevState: CreateTripActionState,
  formData: FormData
): Promise<CreateTripActionState> {
  const tripName = String(formData.get("tripName") ?? "").trim();
  const destination = String(formData.get("destination") ?? "").trim();
  const tripDate = String(formData.get("tripDate") ?? "").trim();
  const tripTime = String(formData.get("tripTime") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const coverSrc = String(formData.get("coverSrc") ?? "").trim();

  const fieldErrors: NonNullable<CreateTripActionState["fieldErrors"]> = {};

  if (!tripName) {
    fieldErrors.tripName = "Give your trip a name so everyone recognizes it.";
  } else if (tripName.length > 120) {
    fieldErrors.tripName = "Trip name must be 120 characters or fewer.";
  }

  if (!destination) {
    fieldErrors.destination = "Enter where you are headed.";
  } else if (destination.length > 140) {
    fieldErrors.destination = "Destination must be 140 characters or fewer.";
  }

  if (!tripDate || !isValidDateString(tripDate)) {
    fieldErrors.tripDate = "Choose a valid departure date.";
  }

  if (!tripTime || !isValidTimeString(tripTime)) {
    fieldErrors.tripTime = "Select a valid departure time.";
  }

  if (!timezone || !VALID_TIMEZONES.has(timezone)) {
    fieldErrors.timezone = "Select a supported timezone.";
  }

  if (description.length > 220) {
    fieldErrors.description = "Description must be 220 characters or fewer.";
  }

  const isAllowedCover =
    VALID_PRESET_SRCS.has(coverSrc) ||
    (coverSrc.startsWith("trips/") && !coverSrc.includes(".."));

  if (!coverSrc || !isAllowedCover) {
    fieldErrors.coverSrc =
      "Please select one of the destination cover photographs.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Please review the highlighted fields before continuing.",
      fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: "error",
      message:
        "You must be signed in to create a trip. Please sign in and try again.",
    };
  }

  const inviteToken = randomBytes(32).toString("base64url");
  let tripTimestampIso: string;

  try {
    tripTimestampIso = toZonedIsoString(tripDate, tripTime, timezone);
  } catch {
    return {
      status: "error",
      message: "Unable to parse the selected date and timezone.",
      fieldErrors: { timezone: "Please choose a valid timezone." },
    };
  }

  const { data: createdTrip, error: insertError } = await supabase
    .from("trips")
    .insert({
      title: tripName,
      destination,
      trip_date: tripTimestampIso,
      timezone,
      description: description || null,
      cover_image_path: coverSrc,
      created_by: user.id,
      invite_token: inviteToken,
    })
    .select("id")
    .single();

  if (insertError || !createdTrip) {
    console.error("Failed to create trip:", insertError?.message);
    return {
      status: "error",
      message:
        "We couldn't save your trip right now. Please try again in a moment.",
    };
  }

  // Ensure creator exists as owner even if trigger didn't run
  const fallbackName =
    user.user_metadata?.display_name ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Trip Organizer";

  const { error: memberError } = await supabase
    .from("trip_members")
    .upsert(
      {
        trip_id: createdTrip.id,
        user_id: user.id,
        display_name: String(fallbackName),
        role: "owner",
      },
      { onConflict: "trip_id,user_id" }
    );

  if (memberError) {
    console.error("Failed to attach creator membership:", memberError.message);
    return {
      status: "error",
      message:
        "Your trip record was started, but we couldn't finish setting up your membership.",
    };
  }

  redirect(`/trip/${createdTrip.id}`);
}