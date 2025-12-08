export default function AdminSubmissionDetailLoading() {
  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <div className="h-4 w-32 bg-slate-800 rounded animate-pulse" />
        <div className="h-8 w-64 bg-slate-800 rounded animate-pulse" />
        <div className="h-3 w-96 bg-slate-800 rounded animate-pulse" />
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-slate-800 rounded-lg p-3">
            <div className="h-4 w-20 bg-slate-800 rounded animate-pulse mb-2" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-slate-800 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-800 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-slate-800 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>

      <div className="border border-slate-800 rounded-lg p-3">
        <div className="h-4 w-32 bg-slate-800 rounded animate-pulse mb-2" />
        <div className="h-4 w-full bg-slate-800 rounded animate-pulse" />
      </div>

      <div className="border border-slate-700 rounded-lg p-3 bg-slate-900/50">
        <div className="h-4 w-64 bg-slate-800 rounded animate-pulse mb-3" />
        <div className="h-10 w-40 bg-slate-800 rounded animate-pulse" />
      </div>
    </section>
  );
}

