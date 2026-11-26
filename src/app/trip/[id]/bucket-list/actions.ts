"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface BucketListActionState {
  status: "idle" | "error";
  message?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function authorizeMember(tripId: string) {
  if (!UUID_REGEX.test(tripId)) {
    return { error: "Invalid trip identifier." as const };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to update this bucket list." as const };
  }

  const { data: member, error: memberError } = await supabase
    .from("trip_members")
    .select("id")
    .eq("trip_id", tripId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (memberError || !member) {
    return {
      error: "Only members of this trip can add or complete activities.",
    };
  }

  return { supabase, userId: user.id };
}

export async function addBucketListItemAction(
  tripId: string,
  _prevState: BucketListActionState,
  formData: FormData
): Promise<BucketListActionState> {
  const auth = await authorizeMember(tripId);
  if ("error" in auth) {
    return { status: "error", message: auth.error };
  }

  const rawText = String(formData.get("activityText") ?? "");
  const activityText = rawText.trim().replace(/\s+/g, " ");

  if (!activityText) {
    return {
      status: "error",
      message: "Enter an activity or wish before adding it to the list.",
    };
  }

  if (activityText.length > 280) {
    return {
      status: "error",
      message: "Activity text must be 280 characters or fewer.",
    };
  }

  const { error: insertError } = await auth.supabase
    .from("bucket_list_items")
    .insert({
      trip_id: tripId,
      activity_text: activityText,
      created_by: auth.userId,
      is_completed: false,
      completed_by: null,
      completed_at: null,
    });

  if (insertError) {
    return {
      status: "error",
      message: "Couldn't add that activity right now. Please try again.",
    };
  }

  revalidatePath(`/trip/${tripId}/bucket-list`);
  return { status: "idle" };
}

export async function toggleBucketListItemAction(
  tripId: string,
  itemId: string,
  nextCompleted: boolean
): Promise<BucketListActionState> {
  const auth = await authorizeMember(tripId);
  if ("error" in auth) {
    return { status: "error", message: auth.error };
  }

  if (!UUID_REGEX.test(itemId)) {
    return { status: "error", message: "Invalid bucket list item." };
  }

  const updatePayload = nextCompleted
    ? {
        is_completed: true,
        completed_by: auth.userId,
        completed_at: new Date().toISOString(),
      }
    : {
        is_completed: false,
        completed_by: null,
        completed_at: null,
      };

  const { error: updateError } = await auth.supabase
    .from("bucket_list_items")
    .update(updatePayload)
    .eq("id", itemId)
    .eq("trip_id", tripId);

  if (updateError) {
    return {
      status: "error",
      message: "Couldn't update completion status. Please try again.",
    };
  }

  revalidatePath(`/trip/${tripId}/bucket-list`);
  return { status: "idle" };
}