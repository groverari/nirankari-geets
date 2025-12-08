import { Card, CardContent } from "@/components/ui/card";

export default function AdminApplicationsLoading() {
  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-border">
        <div className="h-9 w-48 bg-muted rounded-lg animate-pulse" />
        <div className="h-4 w-96 bg-muted rounded-lg animate-pulse" />
      </header>

      <div className="flex gap-2">
        <div className="h-8 w-20 bg-muted rounded-lg animate-pulse" />
        <div className="h-8 w-24 bg-muted rounded-lg animate-pulse" />
        <div className="h-8 w-24 bg-muted rounded-lg animate-pulse" />
        <div className="h-8 w-16 bg-muted rounded-lg animate-pulse" />
      </div>

      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-5 space-y-3">
              <div className="flex justify-between">
                <div className="h-5 w-48 bg-muted rounded animate-pulse" />
                <div className="h-5 w-16 bg-muted rounded-lg animate-pulse" />
              </div>
              <div className="h-3 w-64 bg-muted rounded animate-pulse" />
              <div className="h-20 w-full bg-muted rounded animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

