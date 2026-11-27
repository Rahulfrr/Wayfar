import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { Compass, Lock, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InviteJoinPage({ params }: InvitePageProps) {
  const { token: rawToken } = await params;
  const token = decodeURIComponent(rawToken ?? "").trim();

  if (!token) {
    notFound();
  }

  const nextPath = `/invite/${encodeURIComponent(token)}`;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .select("id, title, destination, invite_token, invite_enabled, created_by")
    .eq("invite_token", token)
    .maybeSingle();

  if (tripError || !trip) {
    notFound();
  }

  if (trip.invite_enabled === false && trip.created_by !== user.id) {
    return (
      <div className="min-h-screen bg-[#F4F0E7] px-5 py-16 text-[#142B35] sm:px-8">
        <div className="surface-paper mx-auto max-w-lg rounded-[3px] p-8 text-center sm:p-10">
          <Lock className="mx-auto h-8 w-8 text-[#C89460]" />
          <p className="eyebrow-label mt-4 text-[#C89460]">Invitation Paused</p>
          <h1 className="mt-2 font-serif text-3xl text-[#142B35]">
            This invite link is currently disabled
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#43565E]">
            The trip host has paused new invitations for{" "}
            <span className="font-medium text-[#142B35]">{trip.title}</span>.
            Ask them to re-enable the link or add you directly.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/trips"
              className="btn-base btn-primary px-5 py-2.5 text-sm"
            >
              <span>Go to My trips</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="btn-base btn-outline px-5 py-2.5 text-sm"
            >
              Back home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { data: existingMember } = await supabase
    .from("trip_members")
    .select("id")
    .eq("trip_id", trip.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existingMember) {
    const fallbackName =
      (typeof user.user_metadata?.display_name === "string" &&
        user.user_metadata.display_name.trim()) ||
      (typeof user.user_metadata?.full_name === "string" &&
        user.user_metadata.full_name.trim()) ||
      user.email?.split("@")[0] ||
      "Traveler";

    const role = trip.created_by === user.id ? "owner" : "member";

    const { error: insertError } = await supabase.from("trip_members").insert({
      trip_id: trip.id,
      user_id: user.id,
      display_name: fallbackName,
      role,
    });

    if (insertError) {
      return (
        <div className="min-h-screen bg-[#F4F0E7] px-5 py-16 text-[#142B35] sm:px-8">
          <div className="surface-paper mx-auto max-w-lg rounded-[3px] p-8 text-center sm:p-10">
            <Compass className="mx-auto h-8 w-8 text-[#B84A39]" />
            <p className="eyebrow-label mt-4 text-[#B84A39]">
              Could Not Join Trip
            </p>
            <h1 className="mt-2 font-serif text-3xl text-[#142B35]">
              Unable to add your account to {trip.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#43565E]">
              Please try opening the invitation link again in a moment, or check
              your trips list.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={nextPath}
                className="btn-base btn-primary px-5 py-2.5 text-sm"
              >
                Try again
              </Link>
              <Link
                href="/trips"
                className="btn-base btn-outline px-5 py-2.5 text-sm"
              >
                My trips
              </Link>
            </div>
          </div>
        </div>
      );
    }
  }

  redirect(`/trip/${trip.id}`);
}