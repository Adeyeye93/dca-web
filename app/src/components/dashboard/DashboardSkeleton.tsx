function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg ${className}`} style={{ backgroundColor: "#EFECE6" }} />;
}

/** Matches the real layout's shape so nothing shifts when data arrives — no spinner, no layout jump. */
export function DashboardSkeleton() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6" aria-busy="true" aria-live="polite">
      <Block className="h-32" />
      <Block className="h-24" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Block className="h-48" />
        <Block className="h-48" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Block className="h-40" />
        <Block className="h-40" />
      </div>
      <Block className="h-40" />
    </div>
  );
}
