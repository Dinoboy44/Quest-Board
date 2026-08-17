export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-sm bg-charcoal-700 ${className}`} />;
}

export function QuestCardSkeleton() {
  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-parchment-400/10 bg-charcoal-800 p-5">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="mb-2 h-5 w-4/5" />
        <Skeleton className="mb-4 h-3 w-full" />
        <div className="mb-4 flex gap-1.5">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-5 w-12" />
        </div>
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between border-t border-parchment-400/10 pt-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
    </div>
  );
}
