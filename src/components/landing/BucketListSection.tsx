import { Check, Circle } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { KeepsakeFrame } from "@/components/ui/KeepsakeFrame";
import { LANDING_IMAGES } from "@/lib/landing-images";

const BUCKET_LIST_NOTES = [
  {
    title: "Sunrise walk through Fushimi Inari before the tour buses",
    addedBy: "Suggested by Maya",
    note: "Meet at the station gate at 6:15 AM with hot canned coffee.",
    checked: true,
  },
  {
    title: "Dinner counter reservation in Pontocho Alley",
    addedBy: "Suggested by Daniel",
    note: "Looking for an intimate yakitori spot overlooking the river.",
    checked: true,
  },
  {
    title: "Afternoon boat ride along the Hozugawa river gorge",
    addedBy: "Suggested by Claire",
    note: "Save for a clear day mid-week.",
    checked: false,
  },
  {
    title: "Handwritten stamps at three neighborhood temples",
    addedBy: "Suggested by Leo",
    note: "Bring the linen goshuincho notebook from home.",
    checked: false,
  },
];

export function BucketListSection() {
  const mainPhoto = LANDING_IMAGES.bucketListMain;
  const detailPhoto = LANDING_IMAGES.bucketListDetail;

  return (
    <section
      id="bucket-list"
      className="scroll-mt-8 border-t border-[#142B35]/10 bg-[#FAF8F4] px-6 py-28 md:px-12 md:py-36"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-12">
        {/* Left Editorial Column & Field Notes */}
        <div className="lg:col-span-6">
          <EditorialReveal>
            <p className="eyebrow-label text-[#7C9685]">
              02 · Shared Bucket List
            </p>
            <h2 className="mt-3 text-[#142B35]">
              Gather the little wishes before you arrive.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#43565E]">
              No bloated spreadsheets or lost group-chat links. Just a calm,
              shared page where everyone tucks away the cafés, viewpoints, and
              unhurried detours they hope to experience together.
            </p>
          </EditorialReveal>

          {/* Paper Ledger List */}
          <EditorialReveal delay={0.1} className="mt-10">
            <div className="surface-paper divide-y divide-[#142B35]/10 rounded-[3px]">
              {BUCKET_LIST_NOTES.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-5 transition-colors hover:bg-[#F4F0E7]/60"
                >
                  <div className="mt-1 shrink-0">
                    {item.checked ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-[2px] bg-[#7C9685] text-[#FAF8F4]">
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      </span>
                    ) : (
                      <Circle className="h-5 w-5 text-[#142B35]/30 stroke-[1.5]" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={`font-serif text-lg leading-snug ${
                          item.checked
                            ? "text-[#142B35]"
                            : "text-[#142B35]/90"
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-[#43565E]">{item.note}</p>
                    <p className="eyebrow-label mt-2.5 text-[10px] text-[#7C9685]">
                      {item.addedBy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </EditorialReveal>
        </div>

        {/* Right Layered Photography */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-lg lg:max-w-none">
            <EditorialReveal delay={0.08}>
              <KeepsakeFrame
                src={mainPhoto.src}
                alt={mainPhoto.alt}
                caption={mainPhoto.location}
                dateStamp={mainPhoto.coordinates}
                variant="editorial"
                aspect="portrait"
                className="w-full sm:w-[84%]"
              />
            </EditorialReveal>

            {/* Layered Secondary Scrapbook Print */}
            <EditorialReveal
              delay={0.2}
              className="mt-8 sm:-mt-32 sm:ml-auto sm:w-[56%]"
            >
              <KeepsakeFrame
                src={detailPhoto.src}
                alt={detailPhoto.alt}
                caption="First light above the valley"
                dateStamp="NOTE 04"
                variant="scrapbook"
                aspect="landscape"
                tilt="right"
              />
            </EditorialReveal>
          </div>
        </div>
      </div>
    </section>
  );
}