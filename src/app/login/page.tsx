"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [infoMessage, setInfoMessage] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setIsLoading(true);

    const supabase = createClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: displayName.trim() || email.split("@")[0],
          },
        },
      });

      setIsLoading(false);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      // If email confirmation is disabled in Supabase, session is active immediately
      if (data.session) {
        router.push("/create");
        router.refresh();
        return;
      }

      setInfoMessage(
        "Account created. Check your inbox to confirm your email—or disable 'Confirm email' in Supabase Auth > Providers > Email for instant local testing."
      );
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    router.push("/create");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <header className="border-b border-[#142B35]/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-12">
          <Link
            href="/"
            className="font-serif text-2xl tracking-[0.14em] text-[#142B35]"
          >
            WAYFAR
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#43565E] hover:text-[#142B35]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back home</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-md px-6 py-20">
        <p className="eyebrow-label text-[#7C9685]">Traveler Passport</p>
        <h1 className="mt-3 font-serif text-4xl text-[#142B35]">
          {mode === "signin" ? "Welcome back." : "Create your account."}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#43565E]">
          {mode === "signin"
            ? "Sign in to start a trip countdown or open your shared travel rooms."
            : "Set up an account so your trips and keepsakes stay tied to you."}
        </p>

        {/* Mode Toggle */}
        <div className="mt-8 grid grid-cols-2 rounded-[3px] border border-[#142B35]/15 bg-[#FAF8F4] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setErrorMessage(null);
              setInfoMessage(null);
            }}
            className={`rounded-[2px] py-2 text-xs font-medium transition-colors ${
              mode === "signin"
                ? "bg-[#142B35] text-[#F4F0E7]"
                : "text-[#43565E] hover:text-[#142B35]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setErrorMessage(null);
              setInfoMessage(null);
            }}
            className={`rounded-[2px] py-2 text-xs font-medium transition-colors ${
              mode === "signup"
                ? "bg-[#142B35] text-[#F4F0E7]"
                : "text-[#43565E] hover:text-[#142B35]"
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[3px] border border-[#B84A39]/35 bg-[#B84A39]/10 p-3.5 text-xs text-[#7A271A]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A39]" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="rounded-[3px] border border-[#7C9685]/40 bg-[#7C9685]/15 p-3.5 text-xs leading-relaxed text-[#142B35]">
              {infoMessage}
            </div>
          )}

          {mode === "signup" && (
            <div>
              <label
                htmlFor="displayName"
                className="block text-sm font-medium text-[#142B35]"
              >
                Your name
              </label>
              <input
                id="displayName"
                type="text"
                required
                placeholder="e.g., Maya"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-2 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-3 text-base text-[#142B35] focus:border-[#142B35] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#142B35]"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-3 text-base text-[#142B35] focus:border-[#142B35] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#142B35]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-3 text-base text-[#142B35] focus:border-[#142B35] focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Please wait...</span>
              </>
            ) : (
              <>
                <span>
                  {mode === "signin" ? "Sign in to WAYFAR" : "Create account"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </main>
    </div>
  );
}