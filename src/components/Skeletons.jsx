export function ListingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-lg border border-[#E5E7EB] bg-white overflow-hidden animate-pulse"
    >
      <div className="aspect-[4/3] w-full bg-[#E5E7EB]" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-20 rounded-sm bg-[#E5E7EB]" />
        <div className="h-4 w-3/4 rounded-sm bg-[#E5E7EB]" />
        <div className="h-3 w-1/2 rounded-sm bg-[#F3F4F6]" />
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-4 w-20 rounded-sm bg-[#E5E7EB]" />
            <div className="h-3 w-24 rounded-sm bg-[#F3F4F6]" />
          </div>
          <div className="h-8 w-24 rounded-md bg-[#E5E7EB]" />
        </div>
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ count = 6 }) {
  return (
    <div
      role="status"
      aria-label="Loading listings"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-[70vh] w-full bg-[#F8FAFC]"
    >
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-3 animate-pulse">
          <div className="h-7 w-48 rounded-md bg-[#E5E7EB]" />
          <div className="h-4 w-80 max-w-full rounded-sm bg-[#F3F4F6]" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <ListingGridSkeleton count={6} />
      </div>
    </div>
  );
}
