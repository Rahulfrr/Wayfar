"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { COMMON_TIMEZONES, COVER_PRESETS } from "@/lib/trip-presets";
import {
  createTripAction,
  type CreateTripActionState,
} from "@/app/create/actions";

export interface TripFormValues {
  tripName: string;
  destination: string;
  tripDate: string;
  tripTime: string;
  timezone: string;
  description: string;
  coverSrc: string;
  coverAlt: string;
}

type FormErrors = Partial<Record<keyof TripFormValues, string>>;

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "Date to be chosen";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const INITIAL_ACTION_STATE: CreateTripActionState = {
  status: "idle",
};

export function CreateTripForm() {
  const [actionState, formAction, isPending] = React.useActionState(
    createTripAction,
    INITIAL_ACTION_STATE
  );

  const [values, setValues] = React.useState<TripFormValues>({
    tripName: "",
    destination: "",
    tripDate: "",
    tripTime: "09:00",
    timezone: "Europe/Paris",
    description: "",
    coverSrc: COVER_PRESETS[0].src,
    coverAlt: COVER_PRESETS[0].alt,
  });

  const [clientErrors, setClientErrors] = React.useState<FormErrors>({});

  // Detect browser timezone on mount if it matches our supported list
  React.useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (COMMON_TIMEZONES.some((tz) => tz.value === detected)) {
        setValues((prev) => ({ ...prev, timezone: detected }));
      }
    } catch {
      // Keep fallback timezone
    }
  }, []);

  // Merge server validation errors with any client-side errors
  const errors: FormErrors = {
    ...actionState.fieldErrors,
    ...clientErrors,
  };

  const step1Complete =
    values.tripName.trim().length > 0 && values.destination.trim().length > 0;
  const step2Complete =
    values.tripDate.trim().length > 0 &&
    values.tripTime.trim().length > 0 &&
    values.timezone.trim().length > 0;
  const step3Complete = Boolean(values.coverSrc);

  function updateField<K extends keyof TripFormValues>(
    field: K,
    value: TripFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (clientErrors[field]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handlePresetSelect(preset: (typeof COVER_PRESETS)[number]) {
    updateField("coverSrc", preset.src);
    updateField("coverAlt", preset.alt);
  }

  function validateClientSide(): boolean {
    const nextErrors: FormErrors = {};

    if (!values.tripName.trim()) {
      nextErrors.tripName = "Give your trip a name so everyone recognizes it.";
    }
    if (!values.destination.trim()) {
      nextErrors.destination = "Enter where you are headed.";
    }
    if (!values.tripDate.trim()) {
      nextErrors.tripDate = "Choose a departure date for the countdown.";
    }
    if (!values.tripTime.trim()) {
      nextErrors.tripTime = "Select a departure or arrival time.";
    }
    if (!values.timezone.trim()) {
      nextErrors.timezone = "Select a timezone for the countdown clock.";
    }
    if (!values.coverSrc) {
      nextErrors.coverSrc = "Choose a cover photograph.";
    }

    setClientErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (!validateClientSide()) {
      event.preventDefault();
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pb-28 pt-10 md:px-12 md:pb-36">
      {/* Editorial Progress Indicator */}
      <div
        aria-label="Preparation steps"
        className="mb-12 grid grid-cols-1 gap-4 border-y border-[#142B35]/12 py-5 sm:grid-cols-3"
      >
        <div className="flex items-center gap-3">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] text-xs font-medium transition-colors ${
              step1Complete
                ? "bg-[#7C9685] text-[#FAF8F4]"
                : "border border-[#142B35]/25 text-[#142B35]"
            }`}
          >
            {step1Complete ? <Check className="h-3.5 w-3.5" /> : "01"}
          </span>
          <div>
            <p className="eyebrow-label text-[11px] text-[#142B35]">
              The Journey
            </p>
            <p className="text-xs text-[#6C7D84]">Title &amp; destination</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] text-xs font-medium transition-colors ${
              step2Complete
                ? "bg-[#7C9685] text-[#FAF8F4]"
                : "border border-[#142B35]/25 text-[#142B35]"
            }`}
          >
            {step2Complete ? <Check className="h-3.5 w-3.5" /> : "02"}
          </span>
          <div>
            <p className="eyebrow-label text-[11px] text-[#142B35]">
              Departure Window
            </p>
            <p className="text-xs text-[#6C7D84]">Date, time &amp; timezone</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] text-xs font-medium transition-colors ${
              step3Complete
                ? "bg-[#7C9685] text-[#FAF8F4]"
                : "border border-[#142B35]/25 text-[#142B35]"
            }`}
          >
            {step3Complete ? <Check className="h-3.5 w-3.5" /> : "03"}
          </span>
          <div>
            <p className="eyebrow-label text-[11px] text-[#142B35]">
              Atmosphere
            </p>
            <p className="text-xs text-[#6C7D84]">Cover frame &amp; note</p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Editorial Form */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16"
      >
        {/* Left Column: Form Inputs */}
        <form
          action={formAction}
          onSubmit={handleFormSubmit}
          noValidate
          className="space-y-12 lg:col-span-7"
        >
          {/* Hidden input passing selected cover URL to the Server Action */}
          <input type="hidden" name="coverSrc" value={values.coverSrc} />

          {/* Top-level Server Error Banner */}
          {actionState.status === "error" && actionState.message && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-[3px] border border-[#B84A39]/35 bg-[#B84A39]/10 p-4 text-sm text-[#7A271A]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A39]" />
              <div>
                <p className="font-medium">{actionState.message}</p>
              </div>
            </div>
          )}

          {/* Group 1: Trip Identity */}
          <fieldset disabled={isPending} className="space-y-7">
            <legend className="eyebrow-label text-[#7C9685]">
              01 · Name &amp; Place
            </legend>

            <div>
              <label
                htmlFor="tripName"
                className="block text-sm font-medium text-[#142B35]"
              >
                Trip name <span className="text-[#C89460]">*</span>
              </label>
              <input
                id="tripName"
                name="tripName"
                type="text"
                maxLength={120}
                placeholder="e.g., Late Spring in Amalfi"
                value={values.tripName}
                onChange={(e) => updateField("tripName", e.target.value)}
                aria-invalid={Boolean(errors.tripName)}
                aria-describedby={
                  errors.tripName ? "tripName-error" : undefined
                }
                className={`mt-2.5 w-full rounded-[3px] border bg-[#FAF8F4] px-4 py-4 font-serif text-xl text-[#142B35] placeholder:font-sans placeholder:text-base placeholder:text-[#6C7D84]/65 transition-colors focus:border-[#142B35] focus:outline-none ${
                  errors.tripName ? "border-[#B84A39]" : "border-[#142B35]/18"
                }`}
              />
              {errors.tripName && (
                <p
                  id="tripName-error"
                  className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.tripName}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="destination"
                className="block text-sm font-medium text-[#142B35]"
              >
                Destination <span className="text-[#C89460]">*</span>
              </label>
              <div className="relative mt-2.5">
                <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C9685]" />
                <input
                  id="destination"
                  name="destination"
                  type="text"
                  maxLength={140}
                  placeholder="e.g., Ravello & Positano, Italy"
                  value={values.destination}
                  onChange={(e) => updateField("destination", e.target.value)}
                  aria-invalid={Boolean(errors.destination)}
                  aria-describedby={
                    errors.destination ? "destination-error" : undefined
                  }
                  className={`w-full rounded-[3px] border bg-[#FAF8F4] py-3.5 pl-11 pr-4 text-base text-[#142B35] placeholder:text-[#6C7D84]/65 transition-colors focus:border-[#142B35] focus:outline-none ${
                    errors.destination
                      ? "border-[#B84A39]"
                      : "border-[#142B35]/18"
                  }`}
                />
              </div>
              {errors.destination && (
                <p
                  id="destination-error"
                  className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.destination}</span>
                </p>
              )}
            </div>
          </fieldset>

          {/* Group 2: Date, Time & Timezone */}
          <fieldset
            disabled={isPending}
            className="space-y-7 border-t border-[#142B35]/12 pt-10"
          >
            <legend className="eyebrow-label text-[#7C9685]">
              02 · When the Countdown Ends
            </legend>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tripDate"
                  className="block text-sm font-medium text-[#142B35]"
                >
                  Departure date <span className="text-[#C89460]">*</span>
                </label>
                <input
                  id="tripDate"
                  name="tripDate"
                  type="date"
                  value={values.tripDate}
                  onChange={(e) => updateField("tripDate", e.target.value)}
                  aria-invalid={Boolean(errors.tripDate)}
                  aria-describedby={
                    errors.tripDate ? "tripDate-error" : undefined
                  }
                  className={`mt-2.5 w-full rounded-[3px] border bg-[#FAF8F4] px-4 py-3.5 text-base text-[#142B35] transition-colors focus:border-[#142B35] focus:outline-none ${
                    errors.tripDate ? "border-[#B84A39]" : "border-[#142B35]/18"
                  }`}
                />
                {errors.tripDate && (
                  <p
                    id="tripDate-error"
                    className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.tripDate}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="tripTime"
                  className="block text-sm font-medium text-[#142B35]"
                >
                  Departure time <span className="text-[#C89460]">*</span>
                </label>
                <input
                  id="tripTime"
                  name="tripTime"
                  type="time"
                  value={values.tripTime}
                  onChange={(e) => updateField("tripTime", e.target.value)}
                  aria-invalid={Boolean(errors.tripTime)}
                  aria-describedby={
                    errors.tripTime ? "tripTime-error" : undefined
                  }
                  className={`mt-2.5 w-full rounded-[3px] border bg-[#FAF8F4] px-4 py-3.5 text-base text-[#142B35] transition-colors focus:border-[#142B35] focus:outline-none ${
                    errors.tripTime ? "border-[#B84A39]" : "border-[#142B35]/18"
                  }`}
                />
                {errors.tripTime && (
                  <p
                    id="tripTime-error"
                    className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.tripTime}</span>
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="timezone"
                className="block text-sm font-medium text-[#142B35]"
              >
                Timezone <span className="text-[#C89460]">*</span>
              </label>
              <select
                id="timezone"
                name="timezone"
                value={values.timezone}
                onChange={(e) => updateField("timezone", e.target.value)}
                aria-invalid={Boolean(errors.timezone)}
                className="mt-2.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-3.5 text-base text-[#142B35] transition-colors focus:border-[#142B35] focus:outline-none"
              >
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
              {errors.timezone && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.timezone}</span>
                </p>
              )}
            </div>
          </fieldset>

          {/* Group 3: Cover Selection & Short Note */}
          <fieldset
            disabled={isPending}
            className="space-y-7 border-t border-[#142B35]/12 pt-10"
          >
            <legend className="eyebrow-label text-[#7C9685]">
              03 · Cover Photograph &amp; Opening Note
            </legend>

            <div>
              <span className="block text-sm font-medium text-[#142B35]">
                Choose a destination cover
              </span>

              {/* Thumbnail Preset Grid */}
              <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {COVER_PRESETS.map((preset) => {
                  const isSelected = values.coverSrc === preset.src;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetSelect(preset)}
                      className={`group relative overflow-hidden rounded-[3px] border text-left transition-all ${
                        isSelected
                          ? "border-[#142B35] ring-2 ring-[#D8A878]"
                          : "border-[#142B35]/15 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div className="aspect-[4/3] w-full bg-[#E6E0D3]">
                        <img
                          src={preset.src}
                          alt={preset.alt}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="bg-[#FAF8F4] px-2 py-1.5">
                        <p className="truncate text-[11px] font-medium text-[#142B35]">
                          {preset.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {errors.coverSrc && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.coverSrc}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-[#142B35]"
                >
                  Short description{" "}
                  <span className="font-normal text-[#6C7D84]">(optional)</span>
                </label>
                <span className="text-xs text-[#6C7D84]">
                  {values.description.length}/220
                </span>
              </div>
              <textarea
                id="description"
                name="description"
                rows={3}
                maxLength={220}
                placeholder="A short note for the people joining—what you're most looking forward to, or a toast to the days ahead."
                value={values.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="mt-2.5 w-full resize-none rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] p-4 text-base leading-relaxed text-[#142B35] placeholder:text-[#6C7D84]/65 transition-colors focus:border-[#142B35] focus:outline-none"
              />
              {errors.description && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.description}</span>
                </p>
              )}
            </div>
          </fieldset>

          {/* Submit Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#142B35]/12 pt-8">
            <Link
              href="/"
              className="text-sm text-[#43565E] transition-colors hover:text-[#142B35]"
            >
              Cancel
            </Link>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating your trip...</span>
                </>
              ) : (
                <>
                  <span>Create trip &amp; continue</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Right Column: Sticky Live Keepsake Preview */}
        <aside className="lg:sticky lg:top-10 lg:col-span-5">
          <p className="eyebrow-label mb-3 text-[11px] text-[#6C7D84]">
            Live Cover Preview
          </p>

          <div className="surface-elevated overflow-hidden rounded-[3px]">
            <div className="relative aspect-[4/5] w-full bg-[#142B35]">
              <img
                src={values.coverSrc}
                alt={values.coverAlt}
                className="h-full w-full object-cover transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D1D24]/90 via-[#142B35]/25 to-[#0D1D24]/20" />

              {/* Top Destination Pill */}
              <div className="absolute left-5 top-5 right-5 flex items-center justify-between">
                <span className="glass-surface-dark inline-flex items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-xs text-[#F4F0E7]">
                  <MapPin className="h-3.5 w-3.5 text-[#D8A878]" />
                  <span className="max-w-[200px] truncate">
                    {values.destination.trim() || "Your Destination"}
                  </span>
                </span>
              </div>

              {/* Bottom Editorial Title & Date Preview */}
              <div className="absolute inset-x-5 bottom-5">
                <div className="glass-surface-dark rounded-[3px] p-5 text-[#F4F0E7]">
                  <p className="eyebrow-label text-[10px] text-[#D8A878]">
                    {formatDisplayDate(values.tripDate)}
                    {values.tripTime ? ` · ${values.tripTime}` : ""}
                  </p>

                  <h3 className="mt-1.5 font-serif text-2xl leading-snug text-[#F4F0E7]">
                    {values.tripName.trim() || "Untitled Journey"}
                  </h3>

                  {values.description.trim() && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#F4F0E7]/80">
                      {values.description.trim()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </motion.div>
    </div>
  );
}