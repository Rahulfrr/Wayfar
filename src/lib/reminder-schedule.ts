export type ReminderPreset = "1_day" | "3_days" | "1_week" | "custom";

export function isValidTimezone(tz: string | null | undefined): boolean {
  if (!tz || typeof tz !== "string") return false;
  try {
    Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Converts a local wall-clock date (YYYY-MM-DD) and time (HH:MM) in a given
 * IANA timezone into a UTC Date object.
 */
export function zonedLocalToUtcDate(
  dateStr: string,
  timeStr: string,
  timeZone: string
): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr)) return null;

  const safeTz = isValidTimezone(timeZone) ? timeZone : "UTC";
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);

  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  if (Number.isNaN(utcGuess.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(utcGuess);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const zonedAsUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour === "24" ? "0" : map.hour),
    Number(map.minute),
    Number(map.second)
  );

  const offsetMs = zonedAsUtc - utcGuess.getTime();
  const resolved = new Date(utcGuess.getTime() - offsetMs);
  return Number.isNaN(resolved.getTime()) ? null : resolved;
}

export function computePresetReminderUtc(
  tripDateIso: string,
  preset: Exclude<ReminderPreset, "custom">
): Date | null {
  const tripMs = new Date(tripDateIso).getTime();
  if (Number.isNaN(tripMs)) return null;

  const hoursBefore = preset === "1_day" ? 24 : preset === "3_days" ? 72 : 168;
  return new Date(tripMs - hoursBefore * 60 * 60 * 1000);
}

export function formatUtcInTimezone(
  utcIso: string,
  timeZone: string | null | undefined
): string {
  const parsed = new Date(utcIso);
  if (Number.isNaN(parsed.getTime())) return utcIso;
  const safeTz = isValidTimezone(timeZone) ? (timeZone as string) : "UTC";

  return new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}