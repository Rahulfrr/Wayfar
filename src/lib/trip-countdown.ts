export interface CountdownBreakdown {
  isValidDate: boolean;
  hasArrived: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedDate: string;
  formattedTime: string;
  timezoneLabel: string;
}

export function isValidTimezone(tz: string | null | undefined): boolean {
  if (!tz || typeof tz !== "string") return false;
  try {
    Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function formatTripSchedule(
  isoDate: string | null | undefined,
  timezone: string | null | undefined
): {
  isValidDate: boolean;
  targetMs: number;
  formattedDate: string;
  formattedTime: string;
  timezoneLabel: string;
} {
  const safeTz = isValidTimezone(timezone) ? (timezone as string) : "UTC";

  if (!isoDate) {
    return {
      isValidDate: false,
      targetMs: Number.NaN,
      formattedDate: "Date to be confirmed",
      formattedTime: "",
      timezoneLabel: safeTz,
    };
  }

  const parsed = new Date(isoDate);
  const targetMs = parsed.getTime();

  if (Number.isNaN(targetMs)) {
    return {
      isValidDate: false,
      targetMs: Number.NaN,
      formattedDate: "Invalid departure date",
      formattedTime: "",
      timezoneLabel: safeTz,
    };
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parsed);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(parsed);

  return {
    isValidDate: true,
    targetMs,
    formattedDate,
    formattedTime,
    timezoneLabel: safeTz,
  };
}

export function computeCountdown(
  isoDate: string | null | undefined,
  timezone: string | null | undefined,
  nowMs: number = Date.now()
): CountdownBreakdown {
  const schedule = formatTripSchedule(isoDate, timezone);

  if (!schedule.isValidDate) {
    return {
      isValidDate: false,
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

  const diffMs = schedule.targetMs - nowMs;

  if (diffMs <= 0) {
    return {
      isValidDate: true,
      hasArrived: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedDate: schedule.formattedDate,
      formattedTime: schedule.formattedTime,
      timezoneLabel: schedule.timezoneLabel,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isValidDate: true,
    hasArrived: false,
    days,
    hours,
    minutes,
    seconds,
    formattedDate: schedule.formattedDate,
    formattedTime: schedule.formattedTime,
    timezoneLabel: schedule.timezoneLabel,
  };
}

export function padUnit(value: number): string {
  return String(Math.max(0, value)).padStart(2, "0");
}