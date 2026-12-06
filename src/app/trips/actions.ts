"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface DeleteTripResult {
  ok: boolean;
  error?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function deleteTripAction(
  tripId: string
): Promise<DeleteTripResult> {
  if (!UUID_REGEX.test(tripId)) {
    return { ok: false, error: "Invalid trip ID." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "You must be signed in to delete a trip." };
  }

  const { data: trip, error: fetchError } = await supabase
    .from("trips")
    .select("id, created_by")
    .eq("id", tripId)
    .maybeSingle();

  if (fetchError || !trip) {
    return { ok: false, error: "Trip not found." };
  }

  if (trip.created_by !== user.id) {
    return {
      ok: false,
      error: "Only the trip creator can delete this trip.",
    };
  }

  const { error: deleteError } = await supabase
    .from("trips")
    .delete()
    .eq("id", tripId)
    .eq("created_by", user.id);

  if (deleteError) {
    return { ok: false, error: "Could not delete trip right now." };
  }

  revalidatePath("/trips");
  return { ok: true };
}

export async function leaveTripAction(
  tripId: string
): Promise<DeleteTripResult> {
  if (!UUID_REGEX.test(tripId)) {
    return { ok: false, error: "Invalid trip ID." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "You must be signed in to leave a trip." };
  }

  const { data: trip, error: fetchError } = await supabase
    .from("trips")
    .select("id, created_by")
    .eq("id", tripId)
    .maybeSingle();

  if (fetchError || !trip) {
    return { ok: false, error: "Trip not found." };
  }

  if (trip.created_by === user.id) {
    return {
      ok: false,
      error:
        "Trip creators cannot leave their own trip. Delete the trip instead.",
    };
  }

  const { error: leaveError } = await supabase
    .from("trip_members")
    .delete()
    .eq("trip_id", tripId)
    .eq("user_id", user.id);

  if (leaveError) {
    return { ok: false, error: "Could not leave trip right now." };
  }

  revalidatePath("/trips");
  revalidatePath(`/trip/${tripId}`);
  return { ok: true };
}