"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface JoinTripActionState {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: {
    displayName?: string;
  };
}

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

export async function joinTripAction(
  token: string,
  _prevState: JoinTripActionState,
  formData: FormData
): Promise<JoinTripActionState> {
  const cleanToken = String(token ?? "").trim();
  const rawName = String(formData.get("displayName") ?? "");
  const displayName = rawName.trim().replace(/\s+/g, " ");

  if (!TOKEN_PATTERN.test(cleanToken)) {
    return {
      status: "error",
      message: "This invitation link is invalid or has expired.",
    };
  }

  if (!displayName) {
    return {
      status: "error",
      fieldErrors: {
        displayName: "Please enter the name your trip companions will see.",
      },
    };
  }

  if (displayName.length > 60) {
    return {
      status: "error",
      fieldErrors: {
        displayName: "Display name must be 60 characters or fewer.",
      },
    };
  }

  const supabase = await createClient();

  let {
    data: { user },
  } = await supabase.auth.getUser();

  // Assign a stable Supabase authenticated identity (anonymous user) if signed out
  if (!user) {
    const { data: anonData, error: anonError } =
      await supabase.auth.signInAnonymously();

    if (anonError || !anonData.user) {
      return {
        status: "error",
        message:
          "We couldn't start a guest session for this invitation. Please sign in or enable Anonymous Sign-Ins in Supabase.",
      };
    }

    user = anonData.user;
  }

  const { data: joinedTripId, error: joinError } = await supabase.rpc(
    "join_trip_via_invite",
    {
      p_token: cleanToken,
      p_display_name: displayName,
    }
  );

  if (joinError || !joinedTripId) {
    const code = joinError?.code ?? "";
    const msg = joinError?.message ?? "";

    if (code === "P0002" || msg.includes("INVITE_NOT_FOUND_OR_REVOKED")) {
      return {
        status: "error",
        message:
          "This invitation link is no longer active. Ask the trip creator for a fresh link.",
      };
    }

    return {
      status: "error",
      message:
        "We couldn't add you to this trip right now. Please try again.",
    };
  }

  redirect(`/trip/${joinedTripId}`);
}