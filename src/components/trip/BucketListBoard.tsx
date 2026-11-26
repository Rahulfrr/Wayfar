"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  Check,
  Compass,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import {
  addBucketListItemAction,
  toggleBucketListItemAction,
  type BucketListActionState,
} from "@/app/trip/[id]/bucket-list/actions";

export interface BucketListEntry {
  id: string;
  trip_id: string;
  activity_text: string;
  created_by: string;
  is_completed: boolean;
  completed_by: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface MemberLookupItem {
  user_id: string;
  display_name: string;
  role: string;
}

interface BucketListBoardProps {
  tripId: string;
  tripTitle: string;
  destination: string;
  currentUserId: string;
  initialItems: BucketListEntry[];
  members: MemberLookupItem[];
}

const INITIAL_FORM_STATE: BucketListActionState = {
  status: "idle",
};

function formatShortDate(iso: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export function BucketListBoard({
  tripId,
  tripTitle,
  destination,
  currentUserId,
  initialItems,
  members,
}: BucketListBoardProps) {
  const [items, setItems] = React.useState<BucketListEntry[]>(initialItems);
  const [activityText, setActivityText] = React.useState("");
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [isAdding, startAddTransition] = React.useTransition();

  const memberNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const m of members) {
      map.set(m.user_id, m.display_name);
    }
    return map;
  }, [members]);

  function resolveMemberName(userId: string | null): string {
    if (!userId) return "A trip member";
    if (userId === currentUserId) {
      return memberNameMap.get(userId) ?? "You";
    }
    return memberNameMap.get(userId) ?? "A trip member";
  }

  // Subscribe to Supabase Realtime changes for this trip's bucket_list_items
  React.useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`bucket-list-${tripId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bucket_list_items",
          filter: `trip_id=eq.${tripId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const inserted = payload.new as BucketListEntry;
            setItems((prev) => {
              if (prev.some((row) => row.id === inserted.id)) return prev;
              return [...prev, inserted];
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as BucketListEntry;
            setItems((prev) =>
              prev.map((row) => (row.id === updated.id ? updated : row))
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id?: string })?.id;
            if (deletedId) {
              setItems((prev) => prev.filter((row) => row.id !== deletedId));
            }
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [tripId]);

  function handleAddSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionError(null);

    const trimmed = activityText.trim().replace(/\s+/g, " ");
    if (!trimmed) {
      setActionError("Please enter an activity to add to the bucket list.");
      return;
    }

    const formData = new FormData();
    formData.set("activityText", trimmed);

    startAddTransition(async () => {
      const result = await addBucketListItemAction(
        tripId,
        INITIAL_FORM_STATE,
        formData
      );
      if (result.status === "error") {
        setActionError(result.message ?? "Could not add activity.");
        return;
      }
      setActivityText("");
    });
  }

  async function handleToggleComplete(item: BucketListEntry) {
    setActionError(null);
    const nextCompleted = !item.is_completed;
    const previousItems = items;

    setTogglingId(item.id);
    setItems((prev) =>
      prev.map((row) =>
        row.id === item.id
          ? {
              ...row,
              is_completed: nextCompleted,
              completed_by: nextCompleted ? currentUserId : null,
              completed_at: nextCompleted ? new Date().toISOString() : null,
            }
          : row
      )
    );

    const result = await toggleBucketListItemAction(
      tripId,
      item.id,
      nextCompleted
    );

    setTogglingId(null);

    if (result.status === "error") {
      setItems(previousItems);
      setActionError(result.message ?? "Could not update activity.");
    }
  }

  const totalCount = items.length;
  const completedCount = items.filter((item) => item.is_completed).length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-10 sm:px-8 md:px-12 md:pb-32">
      {/* Progress Card */}
      <div className="surface-paper rounded-[3px] p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="eyebrow-label text-[#7C9685]">Shared Progress</p>
            <h2 className="mt-1.5 font-serif text-2xl text-[#142B35] sm:text-3xl">
              {completedCount} of {totalCount}{" "}
              {totalCount === 1 ? "activity" : "activities"} completed
            </h2>
          </div>

          <span className="font-serif text-2xl text-[#142B35]">
            {progressPercent}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Bucket list completion progress"
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#E6E0D3]"
        >
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-[#7C9685]"
          />
        </div>
      </div>

      {/* Add New Activity Form */}
      <form
        onSubmit={handleAddSubmit}
        noValidate
        className="surface-paper mt-8 rounded-[3px] p-6 sm:p-8"
      >
        <label
          htmlFor="activityText"
          className="eyebrow-label block text-[11px] text-[#142B35]"
        >
          Add a Wish or Activity for {destination}
        </label>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="activityText"
            name="activityText"
            type="text"
            maxLength={280}
            disabled={isAdding}
            placeholder={`e.g., Sunset boat ride for ${tripTitle}`}
            value={activityText}
            onChange={(e) => setActivityText(e.target.value)}
            className="w-full rounded-[3px] border border-[#142B35]/18 bg-[#FAF8F4] px-4 py-3 text-base text-[#142B35] placeholder:text-[#6C7D84]/65 focus:border-[#142B35] focus:outline-none"
          />

          <Button
            type="submit"
            variant="primary"
            disabled={isAdding}
            className="shrink-0"
          >
            {isAdding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Add activity</span>
              </>
            )}
          </Button>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 text-xs text-[#B84A39]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}
      </form>

      {/* Activities List or Empty State */}
      <div className="mt-10">
        {items.length === 0 ? (
          <div className="surface-paper rounded-[3px] px-6 py-16 text-center sm:px-10">
            <Compass className="mx-auto h-7 w-7 text-[#7C9685]" />
            <h3 className="mt-4 font-serif text-2xl text-[#142B35]">
              No activities on the list yet.
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#43565E]">
              Start the shared list for {tripTitle}—add a morning café, a
              coastal walk, or a dinner spot everyone wants to try.
            </p>
          </div>
        ) : (
          <ul className="surface-paper divide-y divide-[#142B35]/10 rounded-[3px]">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const addedByLabel = resolveMemberName(item.created_by);
                const completedByLabel = item.is_completed
                  ? resolveMemberName(item.completed_by)
                  : null;
                const isRowBusy = togglingId === item.id;

                return (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex items-start gap-4 p-5 transition-colors sm:p-6 ${
                      item.is_completed
                        ? "bg-[#F4F0E7]/65"
                        : "hover:bg-[#F4F0E7]/40"
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.is_completed}
                      aria-label={
                        item.is_completed
                          ? `Mark "${item.activity_text}" as incomplete`
                          : `Mark "${item.activity_text}" as completed`
                      }
                      disabled={isRowBusy}
                      onClick={() => handleToggleComplete(item)}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border transition-colors ${
                        item.is_completed
                          ? "border-[#7C9685] bg-[#7C9685] text-[#FAF8F4]"
                          : "border-[#142B35]/30 bg-[#FAF8F4] text-transparent hover:border-[#142B35]"
                      }`}
                    >
                      <motion.span
                        initial={false}
                        animate={{
                          scale: item.is_completed ? 1 : 0.7,
                          opacity: item.is_completed ? 1 : 0,
                        }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Check className="h-4 w-4 stroke-[2.5]" />
                      </motion.span>
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`font-serif text-lg leading-snug transition-colors sm:text-xl ${
                          item.is_completed
                            ? "text-[#6C7D84] line-through decoration-[#7C9685]/70"
                            : "text-[#142B35]"
                        }`}
                      >
                        {item.activity_text}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6C7D84]">
                        <span>
                          Added by{" "}
                          <strong className="font-medium text-[#43565E]">
                            {addedByLabel}
                          </strong>
                          {formatShortDate(item.created_at)
                            ? ` · ${formatShortDate(item.created_at)}`
                            : ""}
                        </span>

                        {item.is_completed && completedByLabel && (
                          <span className="inline-flex items-center gap-1 font-medium text-[#7C9685]">
                            <Sparkles className="h-3 w-3" />
                            <span>Completed by {completedByLabel}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}