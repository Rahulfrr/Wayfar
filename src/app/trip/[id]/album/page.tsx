import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  PhotoAlbumGallery,
} from "@/components/trip/PhotoAlbumGallery";
import type { PhotoRecordWithUrl } from "@/app/trip/[id]/album/actions";

interface AlbumPageProps {
  params: Promise<{ id: string }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function TripAlbumPage({ params }: AlbumPageProps) {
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
    .select("id, title, destination, created_by")
    .eq("id", id)
    .single();

  if (tripError || !trip) {
    notFound();
  }

  const [{ data: members }, { data: photoRows }] = await Promise.all([
    supabase
      .from("trip_members")
      .select("id, user_id, display_name, role")
      .eq("trip_id", trip.id),
    supabase
      .from("photos")
      .select("id, trip_id, uploaded_by_member_id, storage_path, caption, created_at")
      .eq("trip_id", trip.id)
      .order("created_at", { ascending: false }),
  ]);

  const memberList = members ?? [];
  const currentMember = memberList.find((m) => m.user_id === user.id);

  if (!currentMember) {
    notFound();
  }

  const isTripCreator =
    trip.created_by === user.id || currentMember.role === "owner";

  const memberNameById = new Map<string, string>();
  for (const m of memberList) {
    memberNameById.set(m.id, m.display_name);
  }

  const rawPhotos = photoRows ?? [];
  const paths = rawPhotos.map((p) => p.storage_path);
  const signedUrlMap = new Map<string, string>();

  if (paths.length > 0) {
    const { data: signedBatch } = await supabase.storage
      .from("trip-photos")
      .createSignedUrls(paths, 3600);

    for (const item of signedBatch ?? []) {
      if (item.path && item.signedUrl) {
        signedUrlMap.set(item.path, item.signedUrl);
      }
    }
  }

  const initialPhotos: PhotoRecordWithUrl[] = rawPhotos.map((row) => ({
    ...row,
    uploader_name:
      memberNameById.get(row.uploaded_by_member_id) ?? "Trip Member",
    signed_url: signedUrlMap.get(row.storage_path) ?? null,
  }));

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <header className="surface-ocean border-b border-[#F4F0E7]/10">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 md:px-12 md:py-10">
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
              {trip.title} — Photo Album
            </h1>
            <p className="mt-2 text-sm text-[#F4F0E7]/75">
              A shared digital scrapbook that stays with your trip before and
              after departure.
            </p>
          </div>
        </div>
      </header>

      <main>
        <PhotoAlbumGallery
          tripId={trip.id}
          tripTitle={trip.title}
          destination={trip.destination}
          currentMemberId={currentMember.id}
          isTripCreator={isTripCreator}
          initialPhotos={initialPhotos}
        />
      </main>
    </div>
  );
}