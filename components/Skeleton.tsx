export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-2xl ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="card p-6">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="mt-4 h-24 w-full" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-20" />
      </div>
    </div>
  );
}
