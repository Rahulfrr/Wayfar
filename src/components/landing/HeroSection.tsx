"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Compass } from "lucide-react";
import { LANDING_IMAGES } from "@/lib/landing-images";
import { EditorialNav } from "./EditorialNav";

export function HeroSection() {
  const heroImage = LANDING_IMAGES.hero;

  return (
    <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#142B35] text-[#F4F0E7]">
      <EditorialNav />

      {/* Background Destination Photography */}
      <motion.div
        initial={{ scale: 1.05, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-0"
      >
        <img
          src={heroImage.src}
          alt={heroImage.alt}
          className="h-full w-full object-cover object-center"
        />
        {/* Subtle editorial scrim for crisp typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D1D24]/60 via-[#142B35]/40 to-[#0D1D24]/85" />
      </motion.div>

      {/* Main Hero Copy */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-6 pb-16 pt-36 md:px-12 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="eyebrow-label text-[#D8A878]">
            For Family &amp; Close Friends
          </p>

          <h1 className="mt-5 text-[#F4F0E7]">
            The best days are the ones we&apos;re counting down to.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F4F0E7]/85 md:text-lg">
            A shared space for the trips we&apos;re dreaming about, the moments
            we&apos;re waiting for, and the memories we&apos;ll keep forever.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/create"
              className="btn-base btn-sunset px-7 py-3.5 text-sm md:text-base"
            >
              <span>Create a trip</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#countdown"
              className="btn-base btn-ghost-light px-7 py-3.5 text-sm md:text-base"
            >
              <span>Explore the experience</span>
            </a>
          </div>
        </motion.div>

        {/* Bottom Editorial Metadata Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="mt-16 flex flex-col justify-between gap-4 border-t border-[#F4F0E7]/20 pt-6 text-xs text-[#F4F0E7]/75 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2">
            <Compass className="h-3.5 w-3.5 text-[#D8A878]" />
            <span className="eyebrow-label text-[11px] text-[#F4F0E7]/90">
              {heroImage.location}
            </span>
            {heroImage.coordinates && (
              <span className="hidden text-[#F4F0E7]/55 sm:inline">
                — {heroImage.coordinates}
              </span>
            )}
          </div>

          <span className="eyebrow-label text-[11px] text-[#F4F0E7]/70">
            Issue 01 · Shared Travel Almanac
          </span>
        </motion.div>
      </div>
    </section>
  );
}