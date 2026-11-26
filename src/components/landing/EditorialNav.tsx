import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function EditorialNav() {
  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 md:px-12"
      >
        <Link
          href="/"
          className="font-serif text-2xl tracking-[0.14em] text-[#F4F0E7] transition-opacity hover:opacity-85"
        >
          WAYFAR
        </Link>

        <div className="hidden items-center gap-9 md:flex">
          <a
            href="#countdown"
            className="text-sm text-[#F4F0E7]/85 transition-colors hover:text-[#F4F0E7]"
          >
            Countdown
          </a>
          <a
            href="#bucket-list"
            className="text-sm text-[#F4F0E7]/85 transition-colors hover:text-[#F4F0E7]"
          >
            Shared Plans
          </a>
          <a
            href="#memories"
            className="text-sm text-[#F4F0E7]/85 transition-colors hover:text-[#F4F0E7]"
          >
            Memories
          </a>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 border-b border-[#D8A878]/80 pb-1 text-sm font-medium text-[#F4F0E7] transition-colors hover:border-[#D8A878] hover:text-[#D8A878]"
        >
          <span>Create a trip</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#D8A878]" />
        </Link>
      </nav>
    </header>
  );
}