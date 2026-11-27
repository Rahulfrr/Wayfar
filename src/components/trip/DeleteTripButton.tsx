"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteTripAction } from "@/app/trips/actions";

interface DeleteTripButtonProps {
  tripId: string;
  tripTitle: string;
}

export function DeleteTripButton({
  tripId,
  tripTitle,
}: DeleteTripButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = React.useState(false);

  async function handleDelete(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (isDeleting) return;

    const confirmed = window.confirm(
      `Delete "${tripTitle}"? This will remove the trip and its items.`
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const result = await deleteTripAction(tripId);
      if (!result.ok) {
        window.alert(result.error || "Failed to delete trip.");
        return;
      }
      router.refresh();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      aria-label={`Delete ${tripTitle}`}
      title="Delete trip"
      className="inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#F4F0E7]/25 bg-[#0D1D24]/75 text-[#F4F0E7]/85 opacity-0 backdrop-blur-xs transition-all duration-200 hover:border-[#B84A39] hover:bg-[#B84A39] hover:text-[#F4F0E7] focus:opacity-100 group-hover:opacity-100 disabled:opacity-60"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}