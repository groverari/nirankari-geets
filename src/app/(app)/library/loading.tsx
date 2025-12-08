export default function LibraryLoading() {
  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-slate-800/50">
        <div className="h-9 w-48 bg-slate-800/50 rounded-lg animate-pulse" />
        <div className="h-4 w-96 bg-slate-800/50 rounded-lg animate-pulse" />
      </header>

      <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
        <div className="flex-1 h-11 bg-slate-800/50 rounded-lg animate-pulse" />
        <div className="h-11 w-24 bg-slate-800/50 rounded-lg animate-pulse" />
      </div>

      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="border border-slate-800/50 rounded-xl px-5 py-4 bg-slate-900/30 backdrop-blur-sm space-y-3"
          >
            <div className="h-5 w-48 bg-slate-800/50 rounded animate-pulse" />
            <div className="flex gap-2">
              <div className="h-5 w-20 bg-slate-800/50 rounded-md animate-pulse" />
              <div className="h-5 w-24 bg-slate-800/50 rounded-md animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

