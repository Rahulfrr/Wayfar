import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CreateTripForm } from "@/components/trip/CreateTripForm";

export const metadata: Metadata = {
  title: "Create a Trip",
  description:
    "Set the destination, departure date, and cover photograph for your shared WAYFAR travel countdown.",
};

export default async function CreateTripPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <header className="border-b border-[#142B35]/10 bg-[#F4F0E7]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-12">
          <Link
            href="/"
            className="font-serif text-2xl tracking-[0.14em] text-[#142B35] transition-opacity hover:opacity-75"
          >
            WAYFAR
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#43565E] transition-colors hover:text-[#142B35]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return home</span>
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-6 pt-14 md:px-12 md:pt-20">
          <div className="max-w-2xl">
            <p className="eyebrow-label text-[#7C9685]">New Almanac Entry</p>
            <h1 className="mt-3 text-[#142B35]">
              Set the horizon for your next journey.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#43565E] md:text-lg">
              Choose where you&apos;re going, when the countdown ends, and a
              cover frame to welcome the people coming with you.
            </p>
          </div>
        </section>

        <CreateTripForm />
      </main>
    </div>
  );
}