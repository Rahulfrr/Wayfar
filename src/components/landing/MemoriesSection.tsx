import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { KeepsakeFrame } from "@/components/ui/KeepsakeFrame";
import { LANDING_IMAGES } from "@/lib/landing-images";

export function MemoriesSection() {
  const { memoryOne, memoryTwo, memoryThree } = LANDING_IMAGES;

  return (
    <section
      id="memories"
      className="scroll-mt-8 border-t border-[#142B35]/10 bg-[#F4F0E7] px-6 py-28 md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <EditorialReveal className="max-w-2xl">
            <p className="eyebrow-label text-[#7C9685]">
              03 · Digital Scrapbook
            </p>
            <h2 className="mt-3 text-[#142B35]">
              When the countdown ends, the keepsake begins.
            </h2>
          </EditorialReveal>

          <EditorialReveal delay={0.08} className="max-w-md">
            <p className="text-base leading-relaxed text-[#43565E]">
              Every camera roll holds a different angle of the same afternoon.
              Bring everyone&apos;s favorite frames together into one quiet,
              lasting story.
            </p>
          </EditorialReveal>
        </div>

        {/* Staggered Scrapbook Gallery */}
        <div className="mt-16 grid items-start gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
          <EditorialReveal delay={0.05}>
            <KeepsakeFrame
              src={memoryOne.src}
              alt={memoryOne.alt}
              caption="Salt air & late afternoon ferry"
              dateStamp={memoryOne.location}
              variant="scrapbook"
              aspect="portrait"
              tilt="left"
            />
          </EditorialReveal>

          <EditorialReveal delay={0.14} className="md:mt-14">
            <KeepsakeFrame
              src={memoryTwo.src}
              alt={memoryTwo.alt}
              caption="Still water before anyone woke up"
              dateStamp={memoryTwo.location}
              variant="scrapbook"
              aspect="square"
              tilt="none"
            />
          </EditorialReveal>

          <EditorialReveal delay={0.22} className="md:mt-6">
            <KeepsakeFrame
              src={memoryThree.src}
              alt={memoryThree.alt}
              caption="Last light along Highway 1"
              dateStamp={memoryThree.location}
              variant="scrapbook"
              aspect="portrait"
              tilt="right"
            />
          </EditorialReveal>
        </div>
      </div>
    </section>
  );
}