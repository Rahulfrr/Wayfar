import * as React from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

interface LoginPageProps {
  searchParams: Promise<{ mode?: string; next?: string }>;
}

function sanitizeNext(raw: string | undefined): string {
  if (!raw) return "/create";
  const trimmed = raw.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("\\")
  ) {
    return trimmed;
  }
  return "/create";
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialMode = params.mode === "signup" ? "signup" : "signin";
  const nextPath = sanitizeNext(params.next);

  return (
    <div className="min-h-screen bg-[#F4F0E7] px-5 py-10 text-[#142B35] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="font-serif text-xl tracking-[0.16em] text-[#142B35] sm:text-2xl"
        >
          WAYFAR
        </Link>

        <div className="mt-10 text-center">
          <p className="eyebrow-label text-[#7C9685]">WAYFAR Account</p>
          <h1 className="mt-2 font-serif text-4xl text-[#142B35] sm:text-5xl">
            {initialMode === "signup"
              ? "Create your account"
              : "Welcome back"}
          </h1>
        </div>

        <div className="mt-8">
          <React.Suspense
            fallback={
              <div className="surface-paper mx-auto h-80 max-w-md animate-pulse rounded-[3px]" />
            }
          >
            <AuthForm initialMode={initialMode} nextPath={nextPath} />
          </React.Suspense>
        </div>
      </div>
    </div>
  );
}