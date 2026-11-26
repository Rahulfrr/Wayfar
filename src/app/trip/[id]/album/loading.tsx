export default function AlbumLoading() {
  return (
    <div className="min-h-screen bg-[#F4F0E7] text-[#142B35]">
      <div className="surface-ocean border-b border-[#F4F0E7]/10">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 md:px-12">
          <div className="h-3.5 w-32 animate-pulse rounded-[2px] bg-[#D8A878]/30" />
          <div className="mt-3 h-10 w-64 animate-pulse rounded-[3px] bg-[#F4F0E7]/15" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-12 sm:px-8 md:px-12">
        <div className="surface-paper h-44 animate-pulse rounded-[3px]" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="surface-paper h-72 animate-pulse rounded-[3px]" />
          <div className="surface-paper h-80 animate-pulse rounded-[3px]" />
          <div className="surface-paper h-64 animate-pulse rounded-[3px]" />
        </div>
      </div>
    </div>
  );
}