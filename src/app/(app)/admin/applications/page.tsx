import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { AdminApplicationsList } from "./AdminApplicationsList";

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }> | { status?: string };
}) {
  await requireAdmin(); // Protect this page - redirects non-admins
  
  const resolvedSearchParams =
    searchParams instanceof Promise ? await searchParams : searchParams;
  const statusFilter = resolvedSearchParams.status || "PENDING";

  const applications = await prisma.user.findMany({
    where: {
      adminApplicationStatus:
        statusFilter === "ALL"
          ? { not: "NONE" }
          : (statusFilter as "PENDING" | "APPROVED" | "REJECTED"),
    },
    orderBy: { adminApplicationDate: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      adminApplicationStatus: true,
      adminApplicationMessage: true,
      adminApplicationDate: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-border">
        <h1 className="text-3xl font-bold text-foreground">Admin Applications</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Review and manage admin privilege applications from users.
        </p>
      </header>

      <AdminApplicationsList
        applications={applications}
        currentFilter={statusFilter}
      />
    </section>
  );
}

