"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Application = {
  id: string;
  email: string;
  name: string | null;
  adminApplicationStatus: string | null;
  adminApplicationMessage: string | null;
  adminApplicationDate: Date | null;
  role: string;
  createdAt: Date;
};

type AdminApplicationsListProps = {
  applications: Application[];
  currentFilter: string;
};

export function AdminApplicationsList({
  applications,
  currentFilter,
}: AdminApplicationsListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleFilterChange = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "PENDING") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    router.push(`/admin/applications?${params.toString()}`);
  };

  const filters = [
    { value: "PENDING", label: "Pending" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
    { value: "ALL", label: "All" },
  ];

  const getStatusVariant = (
    status: string | null
  ): "default" | "secondary" | "destructive" | "outline" => {
    if (status === "APPROVED") return "default";
    if (status === "REJECTED") return "destructive";
    return "secondary";
  };

  const handleAction = (userId: string, action: "approve" | "reject") => {
    if (!confirm(`Are you sure you want to ${action} this admin application?`)) {
      return;
    }

    setProcessingId(userId);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/applications/${userId}/${action}`, {
          method: "POST",
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ error: "Unknown error" }));
          alert(`Failed to ${action} application: ${errorData.error || errorData.message}`);
          return;
        }

        router.refresh();
      } catch (error) {
        alert(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      } finally {
        setProcessingId(null);
      }
    });
  };

  return (
    <>
      <div className="flex gap-2 flex-wrap">
        {filters.map((filter) => (
          <Button
            key={filter.value}
            onClick={() => handleFilterChange(filter.value)}
            variant={currentFilter === filter.value ? "default" : "outline"}
            size="sm"
            className="text-xs"
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {applications.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="text-4xl mb-3">📝</div>
          <p className="text-sm text-muted-foreground">
            No {currentFilter === "ALL" ? "" : currentFilter.toLowerCase()}{" "}
            applications yet.
          </p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {applications.map((app) => (
            <li key={app.id}>
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-foreground mb-1">
                        {app.name || app.email}
                      </h3>
                      <p className="text-xs text-muted-foreground">{app.email}</p>
                    </div>
                    <Badge
                      variant={getStatusVariant(app.adminApplicationStatus)}
                      className="text-[10px] uppercase tracking-wide"
                    >
                      {app.adminApplicationStatus || "NONE"}
                    </Badge>
                  </div>

                  {app.adminApplicationMessage && (
                    <div className="mb-3 p-3 rounded-lg bg-muted/50 border border-border">
                      <p className="text-xs text-muted-foreground mb-1 font-medium">
                        Application Message:
                      </p>
                      <p className="text-sm text-foreground leading-relaxed">
                        {app.adminApplicationMessage}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-3">
                    {app.adminApplicationDate && (
                      <span>
                        Applied: {new Date(app.adminApplicationDate).toLocaleDateString()}
                      </span>
                    )}
                    <span>•</span>
                    <span>
                      Member since: {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                    {app.role === "ADMIN" && (
                      <>
                        <span>•</span>
                        <span className="text-accent font-medium">Currently Admin</span>
                      </>
                    )}
                  </div>

                  {app.adminApplicationStatus === "PENDING" && (
                    <div className="flex gap-2 pt-3 border-t border-border">
                      <Button
                        onClick={() => handleAction(app.id, "approve")}
                        disabled={processingId === app.id || isPending}
                        size="sm"
                        className="flex-1"
                      >
                        {processingId === app.id ? "Processing..." : "✓ Approve"}
                      </Button>
                      <Button
                        onClick={() => handleAction(app.id, "reject")}
                        disabled={processingId === app.id || isPending}
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                      >
                        {processingId === app.id ? "Processing..." : "✗ Reject"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

