import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { COVER_PRESETS } from "@/lib/trip-presets";
import { TripCountdownStage } from "@/components/trip/TripCountdownStage";
import { InviteLinkManager } from "@/components/trip/InviteLinkManager";
import { ReminderSchedulerCard } from "@/components/trip/ReminderSchedulerCard";

interface TripPageProps {
  params: Promise<{ id: string }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function resolveCoverImageUrl(
  coverPath: string | null | undefined,
  supabaseUrl: string | undefined
): string {
  if (!coverPath) return COVER_PRESETS[0].src;
  if (coverPath.startsWith("https://") || coverPath.startsWith("http://")) {
    return coverPath;
  }
  if (coverPath.startsWith("/") && !coverPath.startsWith("//")) {
    return coverPath;
  }
  if (supabaseUrl && !coverPath.includes("..")) {
    const cleanPath = coverPath.replace(/^\/+/, "");
    return `${supabaseUrl}/storage/v1/object/public/${cleanPath}`;
  }
  return COVER_PRESETS[0].src;
}

export default async function TripRoomPage({ params }: TripPageProps) {
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .select(
      "id, title, destination, trip_date, timezone, description, cover_image_path, invite_token, invite_enabled, created_by, created_at"
    )
    .eq("id", id)
    .single();

  if (tripError || !trip) {
    notFound();
  }

  const { data: members } = await supabase
    .from("trip_members")
    .select("id, user_id, display_name, role, joined_at")
    .eq("trip_id", trip.id)
    .order("joined_at", { ascending: true });

  const memberList = members ?? [];
  const currentMember = memberList.find((m) => m.user_id === user.id);
  const isOwner =
    trip.created_by === user.id || currentMember?.role === "owner";

  const { data: reminders } = currentMember
    ? await supabase
        .from("email_reminders")
        .select(
          "id, recipient_email, scheduled_for, status, sent_at, resend_message_id"
        )
        .eq("trip_id", trip.id)
        .eq("participant_id", currentMember.id)
        .in("status", ["pending", "processing", "sent", "failed"])
        .order("created_at", { ascending: false })
        .limit(1)
    : { data: [] };

  const activeReminder = reminders?.[0] ?? null;

  const coverImageUrl = resolveCoverImageUrl(
    trip.cover_image_path,
    process.env.NEXT_PUBLIC_SUPABASE_URL
  );

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <TripCountdownStage
        tripId={trip.id}
        title={trip.title}
        destination={trip.destination}
        description={trip.description}
        tripDate={trip.trip_date}
        timezone={trip.timezone}
        coverImageUrl={coverImageUrl}
        inviteToken={trip.invite_token}
        inviteEnabled={trip.invite_enabled ?? true}
        members={memberList}
      />

      {currentMember && (
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 md:px-12 md:pb-28">
          <div className="grid gap-8 lg:grid-cols-2">
            <ReminderSchedulerCard
              tripId={trip.id}
              tripDate={trip.trip_date}
              timezone={trip.timezone}
              defaultEmail={user.email ?? ""}
              activeReminder={activeReminder}
            />

            {isOwner && trip.invite_token && (
              <InviteLinkManager
                tripId={trip.id}
                inviteToken={trip.invite_token}
                inviteEnabled={trip.invite_enabled ?? true}
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}