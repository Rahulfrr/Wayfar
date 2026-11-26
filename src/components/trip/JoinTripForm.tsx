"use client";

import * as React from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  joinTripAction,
  type JoinTripActionState,
} from "@/app/invite/[token]/actions";

interface JoinTripFormProps {
  token: string;
  tripTitle: string;
}

const INITIAL_STATE: JoinTripActionState = {
  status: "idle",
};

export function JoinTripForm({ token, tripTitle }: JoinTripFormProps) {
  const boundAction = React.useMemo(
    () => joinTripAction.bind(null, token),
    [token]
  );

  const [state, formAction, isPending] = React.useActionState(
    boundAction,
    INITIAL_STATE
  );
  const [displayName, setDisplayName] = React.useState("");

  return (
    <form action={formAction} noValidate className="space-y-6">
      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[3px] border border-[#B84A39]/35 bg-[#B84A39]/10 p-3.5 text-xs text-[#7A271A]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A39]" />
          <span>{state.message}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="displayName"
          className="block text-sm font-medium text-[#142B35]"
        >
          Your display name <span className="text-[#C89460]">*</span>
        </label>
        <p className="mt-1 text-xs text-[#6C7D84]">
          How your name appears on the <strong className="font-medium text-[#142B35]">{tripTitle}</strong> traveler list.
        </p>

        <input
          id="displayName"
          name="displayName"
          type="text"
          maxLength={60}
          required
          placeholder="e.g., Samira"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          disabled={isPending}
          aria-invalid={Boolean(state.fieldErrors?.displayName)}
          className={`mt-3 w-full rounded-[3px] border bg-[#FAF8F4] px-4 py-3.5 text-base text-[#142B35] placeholder:text-[#6C7D84]/65 transition-colors focus:border-[#142B35] focus:outline-none ${
            state.fieldErrors?.displayName
              ? "border-[#B84A39]"
              : "border-[#142B35]/18"
          }`}
        />

        {state.fieldErrors?.displayName && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#B84A39]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{state.fieldErrors.displayName}</span>
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={isPending}
        className="w-full"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Joining trip...</span>
          </>
        ) : (
          <>
            <span>Join this trip</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}