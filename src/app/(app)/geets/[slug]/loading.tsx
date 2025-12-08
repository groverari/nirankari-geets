export default function GeetLoading() {
  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <div className="h-4 w-16 bg-slate-800 rounded animate-pulse" />
        <div className="h-8 w-64 bg-slate-800 rounded animate-pulse" />
      </header>

      <div className="border border-slate-800 rounded-lg overflow-hidden">
        <div className="flex border-b border-slate-800">
          <div className="flex-1 h-10 bg-slate-800 animate-pulse" />
          <div className="flex-1 h-10 bg-slate-800 animate-pulse" />
          <div className="flex-1 h-10 bg-slate-800 animate-pulse" />
        </div>
        <div className="p-4 min-h-[200px]">
          <div className="space-y-2">
            <div className="h-4 w-full bg-slate-800 rounded animate-pulse" />
            <div className="h-4 w-full bg-slate-800 rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-slate-800 rounded animate-pulse" />
          </div>
        </div>
      </div>

      <div className="border border-slate-800 rounded-lg p-3">
        <div className="h-4 w-32 bg-slate-800 rounded animate-pulse mb-2" />
        <div className="h-4 w-full bg-slate-800 rounded animate-pulse" />
      </div>
    </section>
  );
}

