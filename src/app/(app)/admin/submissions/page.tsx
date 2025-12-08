import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { AdminSubmissionsList } from "./AdminSubmissionsList";

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }> | { status?: string };
}) {
  await requireAdmin(); // Protect this page - redirects non-admins
  
  const resolvedSearchParams =
    searchParams instanceof Promise ? await searchParams : searchParams;
  const statusFilter = resolvedSearchParams.status || "PENDING";

  const submissions = await prisma.submission.findMany({
    where:
      statusFilter === "ALL"
        ? undefined
        : { status: statusFilter as "PENDING" | "ACCEPTED" | "REJECTED" },
    orderBy: { createdAt: "desc" },
    include: {
      submittedBy: true,
      geet: true,
    },
  });

  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-border">
        <h1 className="text-3xl font-bold text-foreground">Submissions (Admin)</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Pending and recent geet / translation submissions.
        </p>
      </header>

      <AdminSubmissionsList
        submissions={submissions}
        currentFilter={statusFilter}
      />
    </section>
  );
}

