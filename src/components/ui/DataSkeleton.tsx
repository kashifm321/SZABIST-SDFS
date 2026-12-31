export function DataSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading data" className="w-full space-y-3 rounded-xl border border-slate-100 bg-white p-4">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4">
          <span className="size-8 rounded-lg bg-slate-100" />
          <span className="h-3 w-1/3 rounded bg-slate-200" />
          <span className="h-3 flex-1 rounded bg-slate-100" />
          <span className="h-5 w-14 rounded-md bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function ValueSkeleton() {
  return <span role="status" aria-label="Loading value" className="inline-block h-4 w-12 animate-pulse rounded bg-slate-300/60" />;
}
