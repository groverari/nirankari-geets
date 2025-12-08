export default function AdminSubmissionsLoading() {
  return (
    <section className="space-y-4">
      <header className="space-y-2">
        <div className="h-8 w-48 bg-slate-800 rounded animate-pulse" />
        <div className="h-4 w-96 bg-slate-800 rounded animate-pulse" />
      </header>

      <div className="flex gap-2">
        <div className="h-8 w-20 bg-slate-800 rounded animate-pulse" />
        <div className="h-8 w-24 bg-slate-800 rounded animate-pulse" />
        <div className="h-8 w-24 bg-slate-800 rounded animate-pulse" />
        <div className="h-8 w-16 bg-slate-800 rounded animate-pulse" />
      </div>

      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="border border-slate-800 rounded-lg px-4 py-3 space-y-2"
          >
            <div className="flex justify-between">
              <div className="h-5 w-48 bg-slate-800 rounded animate-pulse" />
              <div className="h-5 w-16 bg-slate-800 rounded animate-pulse" />
            </div>
            <div className="h-3 w-64 bg-slate-800 rounded animate-pulse" />
            <div className="h-3 w-full bg-slate-800 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </section>
  );
}

