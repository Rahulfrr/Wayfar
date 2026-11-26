import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { COVER_PRESETS } from "@/lib/trip-presets";
import { JoinTripForm } from "@/components/trip/JoinTripForm";

export const metadata: Metadata = {
  title: "You're Invited",
  description: "Join a shared WAYFAR trip countdown and memory scrapbook.",
};

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: rows } = await supabase.rpc("get_invite_preview", {
    p_token: token,
  });

  const preview = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;

  if (!preview || !preview.is_valid) {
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
              <span>WAYFAR home</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-xl px-6 py-24 text-center">
          <p className="eyebrow-label text-[#7C9685]">Invitation Inactive</p>
          <h1 className="mt-3 font-serif text-4xl text-[#142B35]">
            This invitation link is unavailable.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#43565E]">
            The link may have been revoked, replaced with a newer link, or
            entered with a typo. Ask your trip organizer for a fresh invitation
            URL.
          </p>
          <div className="mt-8">
            <Link href="/" className="btn-base btn-primary">
              Return to WAYFAR
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const coverSrc = preview.cover_image_path || COVER_PRESETS[0].src;
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    timeZone: preview.timezone || "UTC",
    dateStyle: "long",
  }).format(new Date(preview.trip_date));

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
            <span>WAYFAR home</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-14 md:px-12 md:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Trip Cover, Name & Destination */}
          <div className="lg:col-span-6">
            <div className="surface-elevated overflow-hidden rounded-[3px]">
              <div className="relative aspect-[4/5] w-full bg-[#142B35]">
                <img
                  src={coverSrc}
                  alt={preview.destination}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1D24]/90 via-[#142B35]/25 to-transparent" />

                <div className="absolute left-5 top-5">
                  <span className="glass-surface-dark inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-xs text-[#F4F0E7]">
                    <MapPin className="h-3.5 w-3.5 text-[#D8A878]" />
                    <span>{preview.destination}</span>
                  </span>
                </div>

                <div className="absolute inset-x-5 bottom-5 text-[#F4F0E7]">
                  <p className="eyebrow-label inline-flex items-center gap-1.5 text-[10px] text-[#D8A878]">
                    <Calendar className="h-3 w-3" />
                    <span>{formattedDate}</span>
                  </p>
                  <h2 className="mt-1.5 font-serif text-3xl text-[#F4F0E7]">
                    {preview.title}
                  </h2>
                  {preview.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#F4F0E7]/80">
                      {preview.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Display Name Join Form */}
          <div className="lg:col-span-6">
            <div className="surface-paper rounded-[3px] p-8 sm:p-10">
              <p className="eyebrow-label text-[#7C9685]">Trip Invitation</p>
              <h1 className="mt-3 font-serif text-4xl text-[#142B35]">
                You&apos;re invited to {preview.title}.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#43565E]">
                Enter your display name below to join the shared countdown and
                travel notes for <strong className="font-medium text-[#142B35]">{preview.destination}</strong>.
              </p>

              <div className="mt-8">
                <JoinTripForm token={token} tripTitle={preview.title} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}