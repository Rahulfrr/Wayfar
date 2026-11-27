import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { HeroSection } from "@/components/landing/HeroSection";
import { CountdownPreviewSection } from "@/components/landing/CountdownPreviewSection";
import { BucketListSection } from "@/components/landing/BucketListSection";
import { MemoriesSection } from "@/components/landing/MemoriesSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8 md:px-12">
        <Link
          href="/"
          className="font-serif text-xl tracking-[0.16em] text-[#142B35] sm:text-2xl"
        >
          WAYFAR
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-3 sm:gap-5"
        >
          {user ? (
            <>
              <Link
                href="/trips"
                className="text-xs font-medium text-[#142B35]/85 transition-colors hover:text-[#142B35] sm:text-sm"
              >
                My trips
              </Link>
              <Link
                href="/create"
                className="btn-base btn-primary px-4 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
              >
                Create a trip
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs font-medium text-[#142B35]/85 transition-colors hover:text-[#142B35] sm:text-sm"
              >
                Sign in
              </Link>
              <Link
                href="/login?mode=signup"
                className="btn-base btn-outline px-3.5 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
              >
                Sign up
              </Link>
              <Link
                href="/create"
                className="btn-base btn-primary px-4 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
              >
                Start a countdown
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <HeroSection />
        <CountdownPreviewSection />
        <BucketListSection />
        <MemoriesSection />
        <FinalCtaSection />
      </main>
    </div>
  );
}