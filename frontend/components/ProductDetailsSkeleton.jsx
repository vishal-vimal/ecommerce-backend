export default function ProductDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 h-5 w-28 animate-pulse rounded-full bg-secondary" />

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="overflow-hidden rounded-[32px] border border-gray-200 bg-white p-4 shadow-sm">
            <div className="aspect-[4/4.5] animate-pulse rounded-[24px] bg-secondary" />
          </div>

          <div className="space-y-5">
            <div className="h-5 w-24 animate-pulse rounded-full bg-secondary" />
            <div className="h-12 w-3/4 animate-pulse rounded-[24px] bg-secondary" />
            <div className="h-8 w-32 animate-pulse rounded-full bg-secondary" />
            <div className="space-y-3">
              <div className="h-4 w-full animate-pulse rounded-full bg-secondary" />
              <div className="h-4 w-11/12 animate-pulse rounded-full bg-secondary" />
              <div className="h-4 w-2/3 animate-pulse rounded-full bg-secondary" />
            </div>
            <div className="h-24 w-full animate-pulse rounded-[24px] bg-secondary" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-12 animate-pulse rounded-2xl bg-secondary" />
              <div className="h-12 animate-pulse rounded-2xl bg-secondary" />
            </div>
          </div>
        </div>

        <div className="mt-12 space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-full bg-secondary" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="market-card overflow-hidden rounded-2xl p-3 animate-pulse"
              >
                <div className="aspect-[4/4.3] rounded-xl bg-secondary" />
                <div className="mt-3 h-5 w-3/4 rounded-full bg-secondary" />
                <div className="mt-2 h-4 w-full rounded-full bg-secondary" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
