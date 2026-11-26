"use client";

import * as React from "react";
import {
  AlertCircle,
  Bell,
  CalendarClock,
  CheckCircle2,
  Loader2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  formatUtcInTimezone,
  type ReminderPreset,
} from "@/lib/reminder-schedule";
import {
  cancelTripReminderAction,
  saveTripReminderAction,
  type ReminderActionState,
} from "@/app/trip/[id]/reminder-actions";

export interface ExistingReminderRecord {
  id: string;
  recipient_email: string;
  scheduled_for: string;
  status: string;
  sent_at: string | null;
  resend_message_id: string | null;
}

interface ReminderSchedulerCardProps {
  tripId: string;
  tripDate: string;
  timezone: string;
  defaultEmail: string;
  activeReminder: ExistingReminderRecord | null;
}

const INITIAL_STATE: ReminderActionState = {
  status: "idle",
};

const PRESET_OPTIONS: { value: ReminderPreset; label: string }[] = [
  { value: "1_day", label: "1 day before" },
  { value: "3_days", label: "3 days before" },
  { value: "1_week", label: "1 week before" },
  { value: "custom", label: "Custom date & time" },
];

export function ReminderSchedulerCard({
  tripId,
  tripDate,
  timezone,
  defaultEmail,
  activeReminder,
}: ReminderSchedulerCardProps) {
  const boundSave = React.useMemo(
    () => saveTripReminderAction.bind(null, tripId),
    [tripId]
  );

  const [state, formAction, isSaving] = React.useActionState(
    boundSave,
    INITIAL_STATE
  );
  const [preset, setPreset] = React.useState<ReminderPreset>("1_day");
  const [recipientEmail, setRecipientEmail] = React.useState(
    activeReminder?.recipient_email || defaultEmail
  );
  const [customDate, setCustomDate] = React.useState("");
  const [customTime, setCustomTime] = React.useState("09:00");
  const [cancelFeedback, setCancelFeedback] =
    React.useState<ReminderActionState>(INITIAL_STATE);
  const [isCancelling, startCancelTransition] = React.useTransition();

  const tripHasStarted = new Date(tripDate).getTime() <= Date.now();
  const canModifyPending =
    activeReminder &&
    (activeReminder.status === "pending" || activeReminder.status === "failed");

  function handleCancel() {
    if (!activeReminder) return;
    setCancelFeedback(INITIAL_STATE);
    startCancelTransition(async () => {
      const res = await cancelTripReminderAction(tripId, activeReminder.id);
      setCancelFeedback(res);
    });
  }

  return (
    <div className="surface-paper rounded-[3px] p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow-label inline-flex items-center gap-1.5 text-[#7C9685]">
          <Bell className="h-3.5 w-3.5" />
          <span>Countdown Email Reminder</span>
        </p>
        {activeReminder && (
          <span className="eyebrow-label rounded-[2px] bg-[#7C9685]/18 px-2.5 py-1 text-[10px] text-[#142B35]">
            {activeReminder.status}
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-[#43565E]">
        Schedule one reminder per trip in{" "}
        <strong className="font-medium text-[#142B35]">{timezone}</strong>.
        Reminders are stored in UTC and never send after the trip begins.
      </p>

      {/* Active Reminder Summary & Cancel Control */}
      {activeReminder && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#142B35]/12 bg-[#F4F0E7] px-4 py-3 text-xs">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 font-medium text-[#142B35]">
              <CalendarClock className="h-3.5 w-3.5 text-[#7C9685]" />
              <span>
                Scheduled for{" "}
                {formatUtcInTimezone(activeReminder.scheduled_for, timezone)}
              </span>
            </p>
            <p className="text-[#6C7D84]">
              To: {activeReminder.recipient_email}
              {activeReminder.status === "sent" && activeReminder.sent_at
                ? ` · Sent ${formatUtcInTimezone(activeReminder.sent_at, timezone)}`
                : ""}
            </p>
          </div>

          {canModifyPending && !tripHasStarted && (
            <button
              type="button"
              disabled={isCancelling || isSaving}
              onClick={handleCancel}
              className="inline-flex items-center gap-1 rounded-[2px] border border-[#142B35]/15 bg-[#FAF8F4] px-3 py-1.5 font-medium text-[#7A271A] transition-colors hover:border-[#B84A39]/40 disabled:opacity-50"
            >
              {isCancelling ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              <span>Cancel</span>
            </button>
          )}
        </div>
      )}

      {/* Status Feedback */}
      {(state.status !== "idle" || cancelFeedback.status !== "idle") && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-[2px] p-3 text-xs ${
            state.status === "error" || cancelFeedback.status === "error"
              ? "border border-[#B84A39]/35 bg-[#B84A39]/10 text-[#7A271A]"
              : "border border-[#7C9685]/35 bg-[#7C9685]/15 text-[#142B35]"
          }`}
        >
          {state.status === "error" || cancelFeedback.status === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#B84A39]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7C9685]" />
          )}
          <span>{state.message || cancelFeedback.message}</span>
        </div>
      )}

      {tripHasStarted ? (
        <p className="mt-4 text-xs text-[#6C7D84]">
          This trip has already begun, so new reminders are closed.
        </p>
      ) : (
        <form action={formAction} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="recipientEmail"
              className="block text-xs font-medium text-[#142B35]"
            >
              Recipient email
            </label>
            <input
              id="recipientEmail"
              name="recipientEmail"
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              className="mt-1.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#142B35] focus:border-[#142B35] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#142B35]">
              When to send
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {PRESET_OPTIONS.map((opt) => {
                const selected = preset === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPreset(opt.value)}
                    className={`rounded-[3px] border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      selected
                        ? "border-[#142B35] bg-[#142B35] text-[#F4F0E7]"
                        : "border-[#142B35]/15 bg-[#FAF8F4] text-[#43565E] hover:text-[#142B35]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <input type="hidden" name="preset" value={preset} />
          </div>

          {preset === "custom" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="customDate"
                  className="block text-xs font-medium text-[#142B35]"
                >
                  Custom date ({timezone})
                </label>
                <input
                  id="customDate"
                  name="customDate"
                  type="date"
                  required
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="mt-1.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-3 py-2 text-sm text-[#142B35] focus:border-[#142B35] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="customTime"
                  className="block text-xs font-medium text-[#142B35]"
                >
                  Custom time ({timezone})
                </label>
                <input
                  id="customTime"
                  name="customTime"
                  type="time"
                  required
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  className="mt-1.5 w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-3 py-2 text-sm text-[#142B35] focus:border-[#142B35] focus:outline-none"
                />
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSaving || isCancelling}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving reminder...</span>
              </>
            ) : (
              <span>
                {canModifyPending ? "Reschedule reminder" : "Schedule reminder"}
              </span>
            )}
          </Button>
        </form>
      )}
    </div>
  );
}