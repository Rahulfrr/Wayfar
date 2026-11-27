"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  signInAction,
  signUpAction,
  type AuthActionState,
} from "@/app/login/actions";

const INITIAL_AUTH_STATE: AuthActionState = {
  status: "idle",
};

function getSafeNext(
  propNext: string | undefined,
  queryNext: string | null
): string {
  const candidate = (queryNext || propNext || "/create").trim();
  if (
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.includes("\\")
  ) {
    return candidate;
  }
  return "/create";
}

export function AuthForm({
  initialMode = "signin",
  nextPath,
}: {
  initialMode?: "signin" | "signup";
  nextPath?: string;
}) {
  const searchParams = useSearchParams();
  const [mode, setMode] = React.useState<"signin" | "signup">(initialMode);

  const resolvedNext = getSafeNext(nextPath, searchParams.get("next"));

  const [signInState, signInFormAction, isSigningIn] = React.useActionState(
    signInAction,
    INITIAL_AUTH_STATE
  );
  const [signUpState, signUpFormAction, isSigningUp] = React.useActionState(
    signUpAction,
    INITIAL_AUTH_STATE
  );

  const activeState = mode === "signin" ? signInState : signUpState;
  const isSubmitting = mode === "signin" ? isSigningIn : isSigningUp;

  return (
    <div className="surface-paper mx-auto w-full max-w-md rounded-[3px] p-7 sm:p-9">
      <div className="mb-6 flex gap-2 border-b border-[#142B35]/12 pb-4">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`rounded-[3px] px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
            mode === "signin"
              ? "bg-[#142B35] text-[#F4F0E7]"
              : "bg-[#F4F0E7] text-[#43565E] hover:text-[#142B35]"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`rounded-[3px] px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
            mode === "signup"
              ? "bg-[#142B35] text-[#F4F0E7]"
              : "bg-[#F4F0E7] text-[#43565E] hover:text-[#142B35]"
          }`}
        >
          Create account
        </button>
      </div>

      <p className="mb-5 text-xs text-[#43565E]">
        {mode === "signin"
          ? "Sign in with your WAYFAR email and password."
          : "New to WAYFAR? Create your account below and sign in right away."}
      </p>

      {mode === "signup" && (
        <div className="mb-5 rounded-[3px] border border-[#142B35]/15 bg-[#FAF8F4] p-4 text-xs text-[#142B35]">
          <p className="eyebrow-label text-[10px] text-[#7C9685]">
            How Getting Started Works
          </p>
          <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 leading-relaxed text-[#43565E]">
            <li>
              Enter your{" "}
              <strong className="font-medium text-[#142B35]">name</strong>,{" "}
              <strong className="font-medium text-[#142B35]">email</strong>, and{" "}
              <strong className="font-medium text-[#142B35]">password</strong>,
              then click{" "}
              <strong className="font-medium text-[#142B35]">
                Create account
              </strong>
              .
            </li>
            <li>
              Your account is ready immediately—no email confirmation step is
              needed.
            </li>
            <li>
              Switch to{" "}
              <strong className="font-medium text-[#142B35]">Sign in</strong> and
              log in with your email and password to continue to your trip or
              create one.
            </li>
          </ol>
        </div>
      )}

      {activeState.status !== "idle" && activeState.message && (
        <div
          role="alert"
          className={`mb-5 rounded-[3px] p-4 text-xs ${
            activeState.status === "error"
              ? "border border-[#B84A39]/35 bg-[#B84A39]/10 text-[#7A271A]"
              : "border border-[#7C9685]/45 bg-[#7C9685]/15 text-[#142B35]"
          }`}
        >
          <p className="leading-relaxed">{activeState.message}</p>
          {mode === "signup" && activeState.status === "success" && (
            <div className="mt-3 flex items-center justify-between border-t border-[#142B35]/10 pt-2.5">
              <span className="text-[11px] text-[#43565E]">
                Ready to enter your account?
              </span>
              <button
                type="button"
                onClick={() => setMode("signin")}
                className="font-medium text-[#142B35] underline underline-offset-2 hover:text-[#1E3D4B]"
              >
                Switch to Sign in
              </button>
            </div>
          )}
        </div>
      )}

      <form
        action={mode === "signin" ? signInFormAction : signUpFormAction}
        className="space-y-4"
      >
        <input type="hidden" name="next" value={resolvedNext} />

        {mode === "signup" && (
          <div>
            <label
              htmlFor="auth-name"
              className="block text-xs font-medium text-[#142B35]"
            >
              Your name
            </label>
            <input
              id="auth-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Aarav Sharma"
              className="mt-1.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#142B35] focus:border-[#142B35] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-medium text-[#142B35]"
          >
            Email address
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#142B35] focus:border-[#142B35] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-medium text-[#142B35]"
          >
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            required
            autoComplete={
              mode === "signin" ? "current-password" : "new-password"
            }
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#142B35] focus:border-[#142B35] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-base btn-primary mt-2 w-full py-3 text-sm disabled:opacity-60"
        >
          {isSubmitting
            ? mode === "signin"
              ? "Signing in..."
              : "Creating account..."
            : mode === "signin"
              ? "Sign in"
              : "Create account"}
        </button>
      </form>
    </div>
  );
}