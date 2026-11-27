"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AuthActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

function resolveSafeNextPath(rawNext: FormDataEntryValue | null): string {
  const candidate = String(rawNext ?? "").trim();
  if (
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.includes("\\")
  ) {
    return candidate;
  }
  return "/create";
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nextPath = resolveSafeNextPath(formData.get("next"));

  if (!email || !password) {
    return {
      status: "error",
      message: "Enter your email address and password to sign in.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      status: "error",
      message: error.message || "Invalid email or password.",
    };
  }

  redirect(nextPath);
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nextPath = resolveSafeNextPath(formData.get("next"));

  if (!name) {
    return {
      status: "error",
      message: "Enter your name so your trip countdowns and invites show it.",
    };
  }

  if (!email || !password) {
    return {
      status: "error",
      message: "Enter an email address and password to create your account.",
    };
  }

  if (password.length < 6) {
    return {
      status: "error",
      message: "Password must be at least 6 characters long.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: name,
        full_name: name,
      },
    },
  });

  if (error) {
    return {
      status: "error",
      message: error.message || "Unable to create account right now.",
    };
  }

  if (data.session) {
    redirect(nextPath);
  }

  return {
    status: "success",
    message:
      "Your WAYFAR account is created. Switch to Sign in and log in with your email and password.",
  };
}