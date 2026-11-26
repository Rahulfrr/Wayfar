import { Calendar, MapPin, Users } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { LANDING_IMAGES } from "@/lib/landing-images";

const COUNTDOWN_UNITS = [
  { value: "42", label: "Days" },
  { value: "14", label: "Hours" },
  { value: "28", label: "Minutes" },
];

export function CountdownPreviewSection() {
  const backdrop = LANDING_IMAGES.countdownBackdrop;

  return (
    <section
      id="countdown"
      className="scroll-mt-8 bg-[#F4F0E7] px-6 py-28 md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <EditorialReveal className="max-w-2xl">
          <p className="eyebrow-label text-[#7C9685]">01 · Anticipation</p>
          <h2 className="mt-3 text-[#142B35]">
            Watch the distance close, together.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#43565E] md:text-lg">
            Every journey gets a quiet home of its own—a shared horizon where
            everyone invited can see the days narrow down before bags are even
            packed.
          </p>
        </EditorialReveal>

        {/* Editorial Countdown Showcase Card */}
        <EditorialReveal delay={0.12} className="mt-14">
          <div className="relative overflow-hidden rounded-[3px] border border-[#142B35]/12 bg-[#142B35] shadow-[var(--shadow-elevated)]">
            {/* Destination Photograph */}
            <div className="relative h-[460px] w-full md:h-[540px]">
              <img
                src={backdrop.src}
                alt={backdrop.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D1D24]/85 via-[#142B35]/30 to-[#0D1D24]/25" />

              {/* Top Editorial Tag */}
              <div className="absolute left-6 top-6 right-6 flex flex-wrap items-center justify-between gap-3 md:left-10 md:right-10 md:top-10">
                <span className="glass-surface-dark inline-flex items-center gap-2 rounded-[2px] px-3.5 py-2 text-xs text-[#F4F0E7]">
                  <MapPin className="h-3.5 w-3.5 text-[#D8A878]" />
                  <span>{backdrop.location}</span>
                </span>

                <span className="glass-surface-dark inline-flex items-center gap-2 rounded-[2px] px-3.5 py-2 text-xs text-[#F4F0E7]/90">
                  <Users className="h-3.5 w-3.5 text-[#7C9685]" />
                  <span>6 travelers invited</span>
                </span>
              </div>

              {/* Bottom Selective Glass Countdown Bar */}
              <div className="absolute inset-x-4 bottom-4 md:inset-x-10 md:bottom-10">
                <div className="glass-surface-dark flex flex-col justify-between gap-8 rounded-[3px] p-6 md:flex-row md:items-end md:p-8">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#D8A878]">
                      <Calendar className="h-3.5 w-3.5" />
                      <span className="eyebrow-label text-[11px]">
                        Departing June 14 · Summer Solstice
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-2xl text-[#F4F0E7] md:text-4xl">
                      Late Spring in Serra de Tramuntana
                    </h3>
                  </div>

                  {/* Countdown Numerals */}
                  <div className="flex items-center gap-6 border-t border-[#F4F0E7]/15 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                    {COUNTDOWN_UNITS.map((unit) => (
                      <div key={unit.label} className="min-w-[64px]">
                        <div className="font-serif text-3xl leading-none text-[#F4F0E7] md:text-5xl">
                          {unit.value}
                        </div>
                        <div className="eyebrow-label mt-2 text-[10px] text-[#F4F0E7]/70">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}