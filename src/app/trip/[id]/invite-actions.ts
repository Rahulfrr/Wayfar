"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface InviteManagementState {
  status: "idle" | "success" | "error";
  message?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function verifyTripOwner(tripId: string) {
  if (!UUID_REGEX.test(tripId)) {
    return { error: "Invalid trip identifier." as const };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to manage invitations." as const };
  }

  const { data: membership, error: memberError } = await supabase
    .from("trip_members")
    .select("role")
    .eq("trip_id", tripId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (memberError || !membership || membership.role !== "owner") {
    return {
      error: "Only the trip creator can revoke or regenerate invitation links.",
    };
  }

  return { supabase, userId: user.id };
}

export async function revokeInviteLinkAction(
  tripId: string
): Promise<InviteManagementState> {
  const authCheck = await verifyTripOwner(tripId);
  if ("error" in authCheck) {
    return { status: "error", message: authCheck.error };
  }

  const { error } = await authCheck.supabase
    .from("trips")
    .update({ invite_enabled: false })
    .eq("id", tripId)
    .eq("created_by", authCheck.userId);

  if (error) {
    return {
      status: "error",
      message: "Couldn't revoke the invitation link. Please try again.",
    };
  }

  revalidatePath(`/trip/${tripId}`);
  return {
    status: "success",
    message: "Invitation link revoked. Previous links no longer grant access.",
  };
}

export async function regenerateInviteLinkAction(
  tripId: string
): Promise<InviteManagementState> {
  const authCheck = await verifyTripOwner(tripId);
  if ("error" in authCheck) {
    return { status: "error", message: authCheck.error };
  }

  const nextToken = randomBytes(32).toString("base64url");

  const { error } = await authCheck.supabase
    .from("trips")
    .update({
      invite_token: nextToken,
      invite_enabled: true,
    })
    .eq("id", tripId)
    .eq("created_by", authCheck.userId);

  if (error) {
    return {
      status: "error",
      message: "Couldn't generate a new invitation link. Please try again.",
    };
  }

  revalidatePath(`/trip/${tripId}`);
  return {
    status: "success",
    message: "New invitation link created. Earlier links are now invalid.",
  };
}