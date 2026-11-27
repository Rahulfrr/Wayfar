import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Compass,
  Images,
  ListChecks,
  MapPin,
  Plus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { COVER_PRESETS } from "@/lib/trip-presets";
import { formatTripSchedule } from "@/lib/trip-countdown";
import { DeleteTripButton } from "@/components/trip/DeleteTripButton";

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

export default async function MyTripsHistoryPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/trips");
  }

  const { data: memberships } = await supabase
    .from("trip_members")
    .select(
      `
      role,
      joined_at,
      trips (
        id,
        title,
        destination,
        trip_date,
        timezone,
        description,
        cover_image_path,
        created_by,
        created_at
      )
    `
    )
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false });

  type TripRow = {
    id: string;
    title: string;
    destination: string;
    trip_date: string | null;
    timezone: string | null;
    description: string | null;
    cover_image_path: string | null;
    created_by: string;
    created_at: string;
  };

  const userTrips = (memberships ?? [])
    .map((m) => {
      const trip = Array.isArray(m.trips) ? m.trips[0] : m.trips;
      if (!trip) return null;
      return {
        ...(trip as TripRow),
        memberRole: m.role,
      };
    })
    .filter((item): item is TripRow & { memberRole: string } => item !== null)
    .sort((a, b) => {
      const aTime = a.trip_date ? new Date(a.trip_date).getTime() : 0;
      const bTime = b.trip_date ? new Date(b.trip_date).getTime() : 0;
      return bTime - aTime;
    });

  const nowMs = Date.now();
  const upcomingTrips = userTrips.filter(
    (t) => !t.trip_date || new Date(t.trip_date).getTime() > nowMs
  );
  const pastTrips = userTrips.filter(
    (t) => t.trip_date && new Date(t.trip_date).getTime() <= nowMs
  );

  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <header className="surface-ocean border-b border-[#F4F0E7]/10">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 md:px-12 md:py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="font-serif text-xl tracking-[0.16em] text-[#F4F0E7]"
            >
              WAYFAR
            </Link>

            <Link
              href="/create"
              className="btn-base btn-sunset px-4 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>New trip</span>
            </Link>
          </div>

          <div className="mt-8">
            <p className="eyebrow-label text-[#D8A878]">Your Travel Archive</p>
            <h1 className="mt-2 font-serif text-4xl text-[#F4F0E7] sm:text-5xl">
              My Trips
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#F4F0E7]/75">
              Trips you created as host and trips you joined via invitation.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:px-12 md:py-16">
        {userTrips.length === 0 ? (
          <div className="surface-paper rounded-[3px] px-6 py-20 text-center sm:px-12">
            <Compass className="mx-auto h-8 w-8 text-[#D8A878]" />
            <h2 className="mt-4 font-serif text-2xl text-[#142B35] sm:text-3xl">
              No trips in your list yet.
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#43565E]">
              Create a new trip countdown or open an invitation link from a
              friend while signed in to your account.
            </p>
            <div className="mt-7">
              <Link
                href="/create"
                className="btn-base btn-primary px-6 py-3 text-sm"
              >
                <Plus className="h-4 w-4 text-[#D8A878]" />
                <span>Create your first trip</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-14">
            {upcomingTrips.length > 0 && (
              <section>
                <div className="mb-6 flex items-baseline justify-between">
                  <div>
                    <p className="eyebrow-label text-[#7C9685]">Active</p>
                    <h2 className="mt-1 font-serif text-2xl text-[#142B35] sm:text-3xl">
                      Upcoming Countdowns ({upcomingTrips.length})
                    </h2>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {upcomingTrips.map((trip) => {
                    const cover = resolveCoverImageUrl(
                      trip.cover_image_path,
                      process.env.NEXT_PUBLIC_SUPABASE_URL
                    );
                    const schedule = formatTripSchedule(
                      trip.trip_date,
                      trip.timezone
                    );
                    const isHost =
                      trip.memberRole === "owner" ||
                      trip.created_by === user.id;

                    return (
                      <article
                        key={trip.id}
                        className="surface-elevated group flex flex-col overflow-hidden rounded-[3px] transition-all duration-300 hover:-translate-y-0.5"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#142B35]">
                          <Link
                            href={`/trip/${trip.id}`}
                            className="block h-full w-full"
                          >
                            <img
                              src={cover}
                              alt={trip.destination}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1D24]/70 via-transparent to-transparent" />
                          </Link>

                          <span className="eyebrow-label pointer-events-none absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[10px] text-[#F4F0E7]">
                            <MapPin className="h-3 w-3 text-[#D8A878]" />
                            <span>{trip.destination}</span>
                          </span>

                          {isHost && (
                            <div className="absolute top-3 right-3 z-10">
                              <DeleteTripButton
                                tripId={trip.id}
                                tripTitle={trip.title}
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-[#6C7D84]">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-[#7C9685]" />
                                <span>{schedule.formattedDate}</span>
                              </span>
                              <span className="eyebrow-label text-[10px] text-[#43565E]">
                                {isHost ? "Host" : "Invited"}
                              </span>
                            </div>

                            <Link href={`/trip/${trip.id}`}>
                              <h3 className="mt-2 font-serif text-2xl text-[#142B35] transition-colors group-hover:text-[#1E3D4B]">
                                {trip.title}
                              </h3>
                            </Link>
                          </div>

                          <div className="mt-6 flex items-center justify-between border-t border-[#142B35]/10 pt-4 text-xs">
                            <div className="flex items-center gap-3 text-[#43565E]">
                              <Link
                                href={`/trip/${trip.id}/bucket-list`}
                                className="inline-flex items-center gap-1 hover:text-[#142B35]"
                              >
                                <ListChecks className="h-3.5 w-3.5 text-[#7C9685]" />
                                <span>Bucket list</span>
                              </Link>
                              <Link
                                href={`/trip/${trip.id}/album`}
                                className="inline-flex items-center gap-1 hover:text-[#142B35]"
                              >
                                <Images className="h-3.5 w-3.5 text-[#C89460]" />
                                <span>Album</span>
                              </Link>
                            </div>

                            <Link
                              href={`/trip/${trip.id}`}
                              className="inline-flex items-center gap-1 font-medium text-[#142B35] hover:text-[#C89460]"
                            >
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {pastTrips.length > 0 && (
              <section>
                <div className="mb-6">
                  <p className="eyebrow-label text-[#C89460]">Completed</p>
                  <h2 className="mt-1 font-serif text-2xl text-[#142B35] sm:text-3xl">
                    Past Journeys &amp; Keepsakes ({pastTrips.length})
                  </h2>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {pastTrips.map((trip) => {
                    const cover = resolveCoverImageUrl(
                      trip.cover_image_path,
                      process.env.NEXT_PUBLIC_SUPABASE_URL
                    );
                    const schedule = formatTripSchedule(
                      trip.trip_date,
                      trip.timezone
                    );
                    const isHost =
                      trip.memberRole === "owner" ||
                      trip.created_by === user.id;

                    return (
                      <article
                        key={trip.id}
                        className="surface-paper group flex flex-col overflow-hidden rounded-[3px] transition-all duration-300 hover:-translate-y-0.5"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#142B35]">
                          <Link
                            href={`/trip/${trip.id}`}
                            className="block h-full w-full"
                          >
                            <img
                              src={cover}
                              alt={trip.destination}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1D24]/70 via-transparent to-transparent" />
                          </Link>

                          <span className="eyebrow-label pointer-events-none absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-[10px] text-[#F4F0E7]">
                            <MapPin className="h-3 w-3 text-[#D8A878]" />
                            <span>{trip.destination}</span>
                          </span>

                          {isHost && (
                            <div className="absolute top-3 right-3 z-10">
                              <DeleteTripButton
                                tripId={trip.id}
                                tripTitle={trip.title}
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <p className="text-xs text-[#6C7D84]">
                              {schedule.formattedDate}
                            </p>
                            <Link href={`/trip/${trip.id}`}>
                              <h3 className="mt-1.5 font-serif text-2xl text-[#142B35]">
                                {trip.title}
                              </h3>
                            </Link>
                          </div>

                          <div className="mt-6 flex items-center justify-between border-t border-[#142B35]/10 pt-4 text-xs">
                            <Link
                              href={`/trip/${trip.id}/album`}
                              className="inline-flex items-center gap-1.5 font-medium text-[#43565E] hover:text-[#142B35]"
                            >
                              <Images className="h-3.5 w-3.5 text-[#C89460]" />
                              <span>View photo album</span>
                            </Link>

                            <Link
                              href={`/trip/${trip.id}`}
                              className="inline-flex items-center gap-1 font-medium text-[#142B35] hover:text-[#C89460]"
                            >
                              <span>Open</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}