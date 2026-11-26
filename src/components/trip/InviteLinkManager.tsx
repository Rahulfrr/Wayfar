"use client";

import * as React from "react";
import {
  Ban,
  Check,
  Copy,
  Link2Off,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  regenerateInviteLinkAction,
  revokeInviteLinkAction,
  type InviteManagementState,
} from "@/app/trip/[id]/invite-actions";

interface InviteLinkManagerProps {
  tripId: string;
  inviteToken: string;
  inviteEnabled: boolean;
}

export function InviteLinkManager({
  tripId,
  inviteToken,
  inviteEnabled,
}: InviteLinkManagerProps) {
  const [copied, setCopied] = React.useState(false);
  const [status, setStatus] = React.useState<InviteManagementState>({
    status: "idle",
  });
  const [isPending, startTransition] = React.useTransition();

  const relativePath = `/invite/${inviteToken}`;

  function getShareableUrl() {
    if (typeof window !== "undefined") {
      return `${window.location.origin}${relativePath}`;
    }
    return relativePath;
  }

  async function handleCopy() {
    if (!inviteEnabled) return;
    try {
      await navigator.clipboard.writeText(getShareableUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  function handleRevoke() {
    startTransition(async () => {
      const result = await revokeInviteLinkAction(tripId);
      setStatus(result);
    });
  }

  function handleRegenerate() {
    startTransition(async () => {
      const result = await regenerateInviteLinkAction(tripId);
      setCopied(false);
      setStatus(result);
    });
  }

  return (
    <div className="surface-paper rounded-[3px] p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow-label text-[#7C9685]">Shareable Invitation Link</p>
        <span
          className={`eyebrow-label rounded-[2px] px-2.5 py-1 text-[10px] ${
            inviteEnabled
              ? "bg-[#7C9685]/18 text-[#142B35]"
              : "bg-[#B84A39]/12 text-[#7A271A]"
          }`}
        >
          {inviteEnabled ? "Active" : "Revoked"}
        </span>
      </div>

      {inviteEnabled ? (
        <>
          <p className="mt-2 text-sm text-[#43565E]">
            Anyone with this link can preview the trip and join with a display
            name.
          </p>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              readOnly
              aria-label="Shareable invitation path"
              value={relativePath}
              className="w-full rounded-[2px] border border-[#142B35]/15 bg-[#F4F0E7] px-3.5 py-2.5 font-mono text-xs text-[#142B35] focus:outline-none"
            />
            <Button
              type="button"
              variant="primary"
              onClick={handleCopy}
              className="shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#D8A878]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy link</span>
                </>
              )}
            </Button>
          </div>
        </>
      ) : (
        <div className="mt-3 flex items-start gap-2.5 rounded-[2px] border border-[#142B35]/12 bg-[#F4F0E7] p-3.5 text-xs text-[#43565E]">
          <Link2Off className="mt-0.5 h-4 w-4 shrink-0 text-[#6C7D84]" />
          <span>
            This invitation link is currently revoked. Regenerate a new link
            whenever you are ready to invite more travelers.
          </span>
        </div>
      )}

      {status.status !== "idle" && status.message && (
        <p
          className={`mt-3 text-xs ${
            status.status === "error" ? "text-[#B84A39]" : "text-[#43565E]"
          }`}
        >
          {status.message}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3 border-t border-[#142B35]/10 pt-5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={handleRegenerate}
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          <span>{inviteEnabled ? "Regenerate link" : "Generate new link"}</span>
        </Button>

        {inviteEnabled && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={handleRevoke}
          >
            <Ban className="h-3.5 w-3.5 text-[#B84A39]" />
            <span>Revoke link</span>
          </Button>
        )}
      </div>
    </div>
  );
}