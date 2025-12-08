"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Submission = {
  id: string;
  type: string;
  submittedTitle: string | null;
  status: string;
  createdAt: Date;
  submittedBy: { email: string | null } | null;
  geet: { slug: string; canonicalTitle: string | null } | null;
  submittedRomanHindi: string | null;
  notes: string | null;
};

type AdminSubmissionsListProps = {
  submissions: Submission[];
  currentFilter: string;
};

export function AdminSubmissionsList({
  submissions,
  currentFilter,
}: AdminSubmissionsListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilterChange = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "PENDING") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    router.push(`/admin/submissions?${params.toString()}`);
  };

  const filters = [
    { value: "PENDING", label: "Pending" },
    { value: "ACCEPTED", label: "Accepted" },
    { value: "REJECTED", label: "Rejected" },
    { value: "ALL", label: "All" },
  ];

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    if (status === "ACCEPTED") return "default";
    if (status === "REJECTED") return "destructive";
    return "secondary";
  };

  const getTypeLabel = (type: string): string => {
    switch (type) {
      case "EDIT_SUGGESTION":
        return "Edit";
      case "TRANSLATION":
        return "Translation";
      case "NEW_GEET":
      default:
        return "New";
    }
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

      {submissions.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-sm text-muted-foreground">
            No {currentFilter === "ALL" ? "" : currentFilter.toLowerCase()}{" "}
            submissions yet.
          </p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {submissions.map((s) => (
            <li key={s.id}>
              <Card className="hover:shadow-lg transition-all group cursor-pointer">
                <Link href={`/admin/submissions/${s.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                            {s.submittedTitle || "(Untitled submission)"}
                          </h3>
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                            {getTypeLabel(s.type)}
                          </Badge>
                        </div>
                      </div>
                      <Badge variant={getStatusVariant(s.status)} className="text-[10px] uppercase tracking-wide">
                        {s.status}
                      </Badge>
                    </div>

                    <div className="text-xs text-muted-foreground mb-2">
                      <span className="font-medium text-foreground">From:</span> {s.submittedBy?.email || "Unknown"} •{" "}
                      {new Date(s.createdAt).toLocaleString()}
                    </div>

                    {s.submittedRomanHindi && (
                      <p className="text-xs text-foreground line-clamp-2 mb-2">
                        {s.submittedRomanHindi}
                      </p>
                    )}

                    {s.geet && (
                      <p className="text-xs text-muted-foreground mb-1">
                        <span className="font-medium text-foreground">Linked to geet:</span>{" "}
                        <Link
                          href={`/geets/${s.geet.slug}`}
                          className="underline text-primary hover:text-primary/80 transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {s.geet.canonicalTitle ?? s.geet.slug}
                        </Link>
                      </p>
                    )}

                    {s.notes && (
                      <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border">
                        <span className="font-medium text-foreground">Notes:</span> {s.notes}
                      </p>
                    )}
                  </CardContent>
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

