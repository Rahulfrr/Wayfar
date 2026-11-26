import { HeroSection } from "@/components/landing/HeroSection";
import { CountdownPreviewSection } from "@/components/landing/CountdownPreviewSection";
import { BucketListSection } from "@/components/landing/BucketListSection";
import { MemoriesSection } from "@/components/landing/MemoriesSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <HeroSection />
      <CountdownPreviewSection />
      <BucketListSection />
      <MemoriesSection />
      <FinalCtaSection />
    </main>
  );
}