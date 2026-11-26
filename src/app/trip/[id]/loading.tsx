export default function TripLoadingPage() {
  return (
    <div className="min-h-screen bg-[#142B35] text-[#F4F0E7]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-5 py-8 sm:px-8 md:px-12 md:py-12">
        <div className="flex items-center justify-between">
          <span className="font-serif text-xl tracking-[0.14em] text-[#F4F0E7]/80 sm:text-2xl">
            WAYFAR
          </span>
          <div className="flex gap-3">
            <div className="h-9 w-24 animate-pulse rounded-[3px] bg-[#F4F0E7]/10" />
            <div className="h-9 w-24 animate-pulse rounded-[3px] bg-[#F4F0E7]/10" />
          </div>
        </div>

        <div className="grid items-end gap-8 py-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-40 animate-pulse rounded-[2px] bg-[#D8A878]/25" />
            <div className="h-14 w-3/4 animate-pulse rounded-[3px] bg-[#F4F0E7]/15" />
            <div className="h-4 w-1/2 animate-pulse rounded-[2px] bg-[#F4F0E7]/10" />
          </div>

          <div className="lg:col-span-6">
            <div className="glass-surface-dark rounded-[4px] p-6 sm:p-8">
              <div className="h-4 w-36 animate-pulse rounded-[2px] bg-[#F4F0E7]/15" />
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="h-24 animate-pulse rounded-[3px] bg-[#F4F0E7]/10" />
                <div className="h-24 animate-pulse rounded-[3px] bg-[#F4F0E7]/10" />
                <div className="h-24 animate-pulse rounded-[3px] bg-[#F4F0E7]/10" />
                <div className="h-24 animate-pulse rounded-[3px] bg-[#F4F0E7]/10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}