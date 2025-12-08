import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { SearchableLibrary } from "./SearchableLibrary";

type LibraryPageProps = {
  searchParams: Promise<{ q?: string; error?: string }> | { q?: string; error?: string };
};

export default async function LibraryPage({ searchParams }: LibraryPageProps) {
  await requireAuth(); // Protect this page

  // Handle both sync and async searchParams for Next.js compatibility
  const resolvedSearchParams =
    searchParams instanceof Promise ? await searchParams : searchParams;
  const initialQuery = (resolvedSearchParams.q || "").trim();
  const error = resolvedSearchParams.error;

  // Load all published geets initially - client-side filtering will handle search
  const allGeets = await prisma.geet.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { canonicalTitle: "asc" },
    include: {
      contents: true,
    },
  });

  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-border">
        <h1 className="text-3xl font-bold text-foreground">Geet Library</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Search and browse Nirankari geets by title, line, or meaning (Hindi,
          Roman Hindi, or English).
        </p>
      </header>

      {error === "admin_required" && (
        <div className="border border-destructive/50 rounded-xl p-4 bg-destructive/10">
          <p className="text-sm text-destructive font-medium">
            ⚠️ You must be an admin to access that page.
          </p>
        </div>
      )}

      <SearchableLibrary
        initialGeets={allGeets}
        initialQuery={initialQuery}
      />
    </section>
  );
}