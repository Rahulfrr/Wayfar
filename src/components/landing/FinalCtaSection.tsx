import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";

export function FinalCtaSection() {
  return (
    <footer className="surface-ocean border-t border-[#F4F0E7]/10 px-6 py-28 md:px-12 md:py-36">
      <div className="mx-auto max-w-4xl text-center">
        <EditorialReveal>
          <p className="eyebrow-label text-[#D8A878]">
            Begin Your Next Chapter
          </p>

          <h2 className="mt-4 text-[#F4F0E7]">
            Where are you going next—and who is coming with you?
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#F4F0E7]/80 md:text-lg">
            Start a shared countdown in under a minute, invite your favorite
            people, and give your upcoming trip a home worth returning to.
          </p>

          <div className="mt-10 flex justify-center">
            <Link
              href="/create"
              className="btn-base btn-sunset px-8 py-4 text-base"
            >
              <span>Create a trip</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </EditorialReveal>
      </div>

      {/* Colophon / Minimal Footer */}
      <div className="mx-auto mt-24 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-[#F4F0E7]/15 pt-8 text-xs text-[#F4F0E7]/60 sm:flex-row">
        <span className="font-serif text-base tracking-[0.14em] text-[#F4F0E7]">
          WAYFAR
        </span>
        <span>Shared countdowns &amp; travel keepsakes for friends and family.</span>
      </div>
    </footer>
  );
}