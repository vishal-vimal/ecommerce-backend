export default function Loader() {
  return (
    <div className="min-h-screen bg-background px-4 py-12 text-text-primary">
      <div className="mx-auto max-w-7xl animate-pulse space-y-8">
        <div className="h-12 w-full rounded-full bg-card/80" />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="h-6 w-32 rounded-full bg-card/80" />
            <div className="h-24 max-w-2xl rounded-[28px] bg-card/80" />
            <div className="h-6 max-w-xl rounded-full bg-card/80" />
            <div className="flex gap-4">
              <div className="h-14 w-40 rounded-full bg-card/80" />
              <div className="h-14 w-44 rounded-full bg-card/80" />
            </div>
          </div>
          <div className="h-[34rem] rounded-[36px] bg-card/80" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-[28px] border border-border bg-card p-4">
              <div className="aspect-[4/5] rounded-[22px] bg-secondary" />
              <div className="mt-5 h-5 w-1/2 rounded-full bg-secondary" />
              <div className="mt-3 h-4 w-3/4 rounded-full bg-secondary" />
              <div className="mt-6 h-11 w-full rounded-full bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
