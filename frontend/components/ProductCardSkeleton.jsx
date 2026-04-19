export default function ProductCardSkeleton() {
  return (
    <div className="market-card overflow-hidden rounded-2xl p-3 animate-pulse">
      <div className="aspect-[4/4.3] rounded-xl bg-secondary" />
      <div className="space-y-3 pt-3">
        <div className="flex items-center justify-between gap-3">
          <div className="h-6 w-20 rounded-full bg-secondary" />
          <div className="h-4 w-10 rounded-full bg-secondary" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-3/4 rounded-full bg-secondary" />
          <div className="h-4 w-full rounded-full bg-secondary" />
          <div className="h-4 w-2/3 rounded-full bg-secondary" />
        </div>
        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="h-4 w-20 rounded-full bg-secondary" />
          <div className="h-10 w-28 rounded-xl bg-secondary" />
        </div>
      </div>
    </div>
  );
}
