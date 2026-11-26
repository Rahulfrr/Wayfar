"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Compass,
  Images,
  ListChecks,
  MapPin,
  Share2,
  Sparkles,
} from "lucide-react";
import {
  computeCountdown,
  formatTripSchedule,
  padUnit,
} from "@/lib/trip-countdown";

export interface TripMemberItem {
  id: string;
  user_id: string;
  display_name: string;
  role: string;
}

export interface TripCountdownStageProps {
  tripId: string;
  title: string;
  destination: string;
  description: string | null;
  tripDate: string | null;
  timezone: string | null;
  coverImageUrl: string;
  inviteToken: string | null;
  inviteEnabled: boolean;
  members: TripMemberItem[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "WF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  "bg-[#D8A878] text-[#142B35]",
  "bg-[#7C9685] text-[#FAF8F4]",
  "bg-[#FAF8F4] text-[#142B35]",
  "bg-[#1E3D4B] text-[#F4F0E7]",
];

function CountdownDigit({ value }: { value: string }) {
  return (
    <div className="relative flex h-12 items-center justify-center overflow-hidden sm:h-16 md:h-[4.5rem]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="block font-serif text-4xl leading-none tracking-tight text-[#F4F0E7] tabular-nums sm:text-5xl md:text-6xl"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export function TripCountdownStage({
  tripId,
  title,
  destination,
  description,
  tripDate,
  timezone,
  coverImageUrl,
  inviteToken,
  inviteEnabled,
  members,
}: TripCountdownStageProps) {
  const [hasMounted, setHasMounted] = React.useState(false);
  const [nowMs, setNowMs] = React.useState<number>(0);
  const [copiedInvite, setCopiedInvite] = React.useState(false);

  React.useEffect(() => {
    setHasMounted(true);
    setNowMs(Date.now());

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const schedule = React.useMemo(
    () => formatTripSchedule(tripDate, timezone),
    [tripDate, timezone]
  );

  const countdown = React.useMemo(() => {
    if (!hasMounted) {
      return {
        isValidDate: schedule.isValidDate,
        hasArrived: false,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        formattedDate: schedule.formattedDate,
        formattedTime: schedule.formattedTime,
        timezoneLabel: schedule.timezoneLabel,
      };
    }
    return computeCountdown(tripDate, timezone, nowMs);
  }, [hasMounted, tripDate, timezone, nowMs, schedule]);

  async function handleShareInvite() {
    if (!inviteToken || !inviteEnabled || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/invite/${inviteToken}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${title} — WAYFAR`,
          text: `Join our countdown and shared trip notes for ${destination}.`,
          url: shareUrl,
        });
        setCopiedInvite(true);
        window.setTimeout(() => setCopiedInvite(false), 2500);
        return;
      }
    } catch {
      // User cancelled share sheet; fallback to clipboard copy
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2500);
    } catch {
      setCopiedInvite(false);
    }
  }

  const timeUnits = [
    { label: "Days", value: hasMounted ? padUnit(countdown.days) : "--" },
    { label: "Hours", value: hasMounted ? padUnit(countdown.hours) : "--" },
    { label: "Minutes", value: hasMounted ? padUnit(countdown.minutes) : "--" },
    { label: "Seconds", value: hasMounted ? padUnit(countdown.seconds) : "--" },
  ];

  return (
    <div className="bg-[#F4F0E7] text-[#142B35]">
      <section className="relative flex min-h-[92vh] w-full flex-col justify-between overflow-hidden bg-[#142B35] text-[#F4F0E7]">
        {/* Full-Bleed Destination Photography with Slow Cinematic Entrance */}
        <motion.div
          initial={{ scale: 1.05, opacity: 0.9 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <img
            src={coverImageUrl}
            alt={`${title} in ${destination}`}
            className="h-full w-full object-cover object-center"
          />
          <div className="cinematic-scrim absolute inset-0" />
        </motion.div>

        {/* Top Editorial Navigation & Actions */}
        <header className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8 md:px-12 md:py-9">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="font-serif text-xl tracking-[0.16em] text-[#F4F0E7] transition-opacity hover:opacity-85 sm:text-2xl"
            >
              WAYFAR
            </Link>

            <Link
              href="/create"
              className="hidden items-center gap-1.5 text-xs text-[#F4F0E7]/75 transition-colors hover:text-[#F4F0E7] sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Create trip</span>
            </Link>
          </div>

          <nav
            aria-label="Trip sections"
            className="flex flex-wrap items-center gap-2 sm:gap-3"
          >
            <Link
              href={`/trip/${tripId}/bucket-list`}
              className="glass-pill inline-flex items-center gap-2 rounded-[3px] px-3.5 py-2 text-xs font-medium text-[#F4F0E7] transition-colors hover:border-[#D8A878]/65 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <ListChecks className="h-4 w-4 text-[#9BB0A2]" />
              <span>Bucket List</span>
            </Link>

            <Link
              href={`/trip/${tripId}/album`}
              className="glass-pill inline-flex items-center gap-2 rounded-[3px] px-3.5 py-2 text-xs font-medium text-[#F4F0E7] transition-colors hover:border-[#D8A878]/65 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Images className="h-4 w-4 text-[#D8A878]" />
              <span>Album</span>
            </Link>

            {inviteToken && inviteEnabled && (
              <button
                type="button"
                onClick={handleShareInvite}
                className="btn-base btn-sunset px-3.5 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
              >
                {copiedInvite ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Invite copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    <span>Share invite</span>
                  </>
                )}
              </button>
            )}
          </nav>
        </header>

        {/* Hero Title, Metadata, Avatars & Floating Glass Countdown Panel */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pb-12 pt-16 sm:px-8 md:px-12 md:pb-16">
          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs sm:text-sm">
                <span className="eyebrow-label inline-flex items-center gap-1.5 text-[#D8A878]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{destination}</span>
                </span>
                <span className="text-[#F4F0E7]/35">/</span>
                <span className="inline-flex items-center gap-1.5 text-[#F4F0E7]/85">
                  <Calendar className="h-3.5 w-3.5 text-[#9BB0A2]" />
                  <span>{countdown.formattedDate}</span>
                </span>
              </div>

              <h1 className="mt-4 break-words text-5xl text-[#F4F0E7] sm:text-6xl md:text-7xl">
                {title}
              </h1>

              {countdown.isValidDate && countdown.formattedTime && (
                <p className="mt-3 text-xs tracking-wide text-[#F4F0E7]/75 sm:text-sm">
                  {countdown.formattedTime} · {countdown.timezoneLabel}
                </p>
              )}

              {description && (
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F4F0E7]/85 sm:text-base">
                  {description}
                </p>
              )}

              {/* Group Member Avatars */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <div className="flex -space-x-2.5 overflow-hidden">
                  {members.slice(0, 6).map((member, index) => (
                    <div
                      key={member.id}
                      title={`${member.display_name} (${member.role})`}
                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0D1D24] text-xs font-semibold shadow-sm ${
                        AVATAR_TONES[index % AVATAR_TONES.length]
                      }`}
                    >
                      {getInitials(member.display_name)}
                    </div>
                  ))}
                  {members.length > 6 && (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0D1D24] bg-[#0D1D24] text-xs font-medium text-[#F4F0E7]">
                      +{members.length - 6}
                    </div>
                  )}
                </div>

                <div className="text-xs text-[#F4F0E7]/85">
                  <span className="font-medium text-[#F4F0E7]">
                    {members.length}{" "}
                    {members.length === 1 ? "traveler" : "travelers"}
                  </span>
                  <span className="ml-1.5 text-[#F4F0E7]/65">
                    {members.map((m) => m.display_name).join(", ")}
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Glass Countdown Panel */}
            <div className="lg:col-span-6">
              {!countdown.isValidDate ? (
                <div className="glass-panel rounded-[4px] p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-xs text-[#D8A878]">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="eyebrow-label text-[11px]">
                      Departure Date Unset or Invalid
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-serif text-2xl text-[#F4F0E7] sm:text-3xl">
                    We couldn&apos;t read a valid countdown date for this trip.
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#F4F0E7]/80">
                    Your shared bucket list and photo album remain open below.
                  </p>
                </div>
              ) : countdown.hasArrived ? (
                <div className="glass-panel rounded-[4px] p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-xs text-[#D8A878]">
                    <Sparkles className="h-4 w-4" />
                    <span className="eyebrow-label text-[11px]">
                      Departure Arrived · Permanent Memory Journal
                    </span>
                  </div>
                  <h2 className="mt-3 font-serif text-3xl text-[#F4F0E7] sm:text-4xl">
                    The adventure begins.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#F4F0E7]/85 sm:text-base">
                    You&apos;ve reached {countdown.formattedDate} in{" "}
                    {destination}. This room stays open as your permanent trip
                    memory page—keep adding photos and shared notes as you go.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href={`/trip/${tripId}/album`}
                      className="btn-base btn-sunset px-5 py-2.5 text-xs sm:text-sm"
                    >
                      <Images className="h-4 w-4" />
                      <span>Open trip album</span>
                    </Link>
                    <Link
                      href={`/trip/${tripId}/bucket-list`}
                      className="btn-base btn-ghost-light px-5 py-2.5 text-xs sm:text-sm"
                    >
                      <ListChecks className="h-4 w-4" />
                      <span>View bucket list</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div
                  aria-label="Live trip countdown"
                  className="glass-panel rounded-[4px] p-5 sm:p-7 md:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F0E7]/15 pb-4">
                    <span className="eyebrow-label inline-flex items-center gap-1.5 text-[11px] text-[#D8A878]">
                      <Compass className="h-3.5 w-3.5" />
                      <span>Counting Down to Departure</span>
                    </span>
                    <span className="text-xs text-[#F4F0E7]/70">
                      {countdown.timezoneLabel}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    {timeUnits.map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-[3px] border border-[#F4F0E7]/12 bg-[#0D1D24]/55 px-3 py-4 text-center sm:px-4 sm:py-6"
                      >
                        <CountdownDigit value={unit.value} />
                        <div className="eyebrow-label mt-2.5 text-[10px] text-[#F4F0E7]/70 sm:text-[11px]">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Warm Sand Companion Spaces (Bucket List & Photo Album) */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:px-12 md:py-24">
        <div className="grid gap-6 md:grid-cols-2 md:gap-8">
          <Link
            href={`/trip/${tripId}/bucket-list`}
            className="surface-paper group flex flex-col justify-between rounded-[3px] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#142B35]/25 sm:p-9"
          >
            <div>
              <div className="flex items-center justify-between">
                <p className="eyebrow-label text-[#7C9685]">Shared Plans</p>
                <ListChecks className="h-5 w-5 text-[#7C9685]" />
              </div>
              <h2 className="mt-3 font-serif text-2xl text-[#142B35] sm:text-3xl">
                Trip Bucket List
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#43565E] sm:text-base">
                Collect restaurants, viewpoints, and shared wishes for{" "}
                {destination} before and during the trip.
              </p>
            </div>
            <span className="mt-7 inline-flex items-center gap-2 text-xs font-medium text-[#142B35] transition-colors group-hover:text-[#7C9685] sm:text-sm">
              <span>Go to bucket list →</span>
            </span>
          </Link>

          <Link
            href={`/trip/${tripId}/album`}
            className="surface-paper group flex flex-col justify-between rounded-[3px] p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#142B35]/25 sm:p-9"
          >
            <div>
              <div className="flex items-center justify-between">
                <p className="eyebrow-label text-[#C89460]">
                  Digital Scrapbook
                </p>
                <Images className="h-5 w-5 text-[#C89460]" />
              </div>
              <h2 className="mt-3 font-serif text-2xl text-[#142B35] sm:text-3xl">
                Trip Photo Album
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#43565E] sm:text-base">
                Gather everyone&apos;s favorite frames and turn{" "}
                {countdown.hasArrived
                  ? "your arrived journey"
                  : "the countdown"}{" "}
                into a lasting keepsake.
              </p>
            </div>
            <span className="mt-7 inline-flex items-center gap-2 text-xs font-medium text-[#142B35] transition-colors group-hover:text-[#C89460] sm:text-sm">
              <span>Open photo album →</span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}