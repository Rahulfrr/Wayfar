"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface SignOutButtonProps {
  className?: string;
}

export function SignOutButton({ className = "" }: SignOutButtonProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#142B35]/80 transition-colors hover:text-[#142B35] disabled:opacity-50 sm:text-sm ${className}`}
    >
      <LogOut className="h-3.5 w-3.5" />
      <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
    </button>
  );
}