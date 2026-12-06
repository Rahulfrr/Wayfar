"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut, Trash2 } from "lucide-react";
import { deleteTripAction, leaveTripAction } from "@/app/trips/actions";

interface DeleteTripButtonProps {
  tripId: string;
  tripTitle: string;
  mode?: "delete" | "leave";
}

export function DeleteTripButton({
  tripId,
  tripTitle,
  mode = "delete",
}: DeleteTripButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = React.useState(false);

  const isLeave = mode === "leave";

  async function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (isPending) return;

    const confirmed = window.confirm(
      isLeave
        ? `Leave "${tripTitle}"? You will lose access to this trip unless invited again.`
        : `Delete "${tripTitle}"? This will remove the trip and its items.`
    );
    if (!confirmed) return;

    setIsPending(true);
    try {
      const result = isLeave
        ? await leaveTripAction(tripId)
        : await deleteTripAction(tripId);

      if (!result.ok) {
        window.alert(
          result.error ||
            (isLeave ? "Failed to leave trip." : "Failed to delete trip.")
        );
        return;
      }
      router.refresh();
    } finally {
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-label={isLeave ? `Leave ${tripTitle}` : `Delete ${tripTitle}`}
      title={isLeave ? "Leave trip" : "Delete trip"}
      className={
        isLeave
          ? "inline-flex items-center gap-1 rounded-[3px] border border-[#F4F0E7]/25 bg-[#0D1D24]/75 px-2.5 py-1.5 text-[11px] font-medium text-[#F4F0E7]/90 opacity-0 backdrop-blur-xs transition-all duration-200 hover:border-[#D8A878] hover:bg-[#142B35] hover:text-[#F4F0E7] focus:opacity-100 group-hover:opacity-100 disabled:opacity-60"
          : "inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#F4F0E7]/25 bg-[#0D1D24]/75 text-[#F4F0E7]/85 opacity-0 backdrop-blur-xs transition-all duration-200 hover:border-[#B84A39] hover:bg-[#B84A39] hover:text-[#F4F0E7] focus:opacity-100 group-hover:opacity-100 disabled:opacity-60"
      }
    >
      {isLeave ? (
        <>
          <LogOut className="h-3.5 w-3.5 text-[#D8A878]" />
          <span>Leave</span>
        </>
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}