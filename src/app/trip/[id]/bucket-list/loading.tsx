export default function BucketListLoading() {
  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <div className="border-b border-[#142B35]/10 bg-[#142B35] text-[#F4F0E7]">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 md:px-12">
          <div className="h-3.5 w-32 animate-pulse rounded-[2px] bg-[#D8A878]/30" />
          <div className="mt-3 h-10 w-72 animate-pulse rounded-[3px] bg-[#F4F0E7]/15" />
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-6 px-5 py-12 sm:px-8 md:px-12">
        <div className="surface-paper h-28 animate-pulse rounded-[3px]" />
        <div className="surface-paper h-32 animate-pulse rounded-[3px]" />
        <div className="surface-paper h-48 animate-pulse rounded-[3px]" />
      </div>
    </div>
  );
}