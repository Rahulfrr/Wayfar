import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BucketListBoard } from "@/components/trip/BucketListBoard";

interface BucketListPageProps {
  params: Promise<{ id: string }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function TripBucketListPage({
  params,
}: BucketListPageProps) {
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

  // RLS ensures only trip members can view the trip
  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .select("id, title, destination")
    .eq("id", id)
    .single();

  if (tripError || !trip) {
    notFound();
  }

  const [{ data: members }, { data: items }] = await Promise.all([
    supabase
      .from("trip_members")
      .select("user_id, display_name, role")
      .eq("trip_id", trip.id)
      .order("joined_at", { ascending: true }),
    supabase
      .from("bucket_list_items")
      .select(
        "id, trip_id, activity_text, created_by, is_completed, completed_by, completed_at, created_at"
      )
      .eq("trip_id", trip.id)
      .order("created_at", { ascending: true }),
  ]);

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <header className="surface-ocean border-b border-[#F4F0E7]/10">
        <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8 md:px-12 md:py-10">
          <div className="flex items-center justify-between gap-4">
            <Link
              href={`/trip/${trip.id}`}
              className="inline-flex items-center gap-2 text-xs text-[#F4F0E7]/80 transition-colors hover:text-[#F4F0E7]"
            >
              <ArrowLeft className="h-4 w-4 text-[#D8A878]" />
              <span>Back to trip countdown</span>
            </Link>

            <Link
              href="/"
              className="font-serif text-lg tracking-[0.14em] text-[#F4F0E7]"
            >
              WAYFAR
            </Link>
          </div>

          <div className="mt-8">
            <p className="eyebrow-label inline-flex items-center gap-1.5 text-[11px] text-[#D8A878]">
              <MapPin className="h-3.5 w-3.5" />
              <span>{trip.destination}</span>
            </p>
            <h1 className="mt-2 font-serif text-4xl text-[#F4F0E7] sm:text-5xl">
              {trip.title} — Bucket List
            </h1>
            <p className="mt-2 text-sm text-[#F4F0E7]/75">
              Shared plans and wishes for everyone on the trip.
            </p>
          </div>
        </div>
      </header>

      <main>
        <BucketListBoard
          tripId={trip.id}
          tripTitle={trip.title}
          destination={trip.destination}
          currentUserId={user.id}
          initialItems={items ?? []}
          members={members ?? []}
        />
      </main>
    </div>
  );
}