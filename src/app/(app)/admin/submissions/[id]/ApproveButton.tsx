"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type ApproveButtonProps = {
  submissionId: string;
  currentStatus: string;
};

export function ApproveButton({ submissionId, currentStatus }: ApproveButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [createdGeetSlug, setCreatedGeetSlug] = useState<string | null>(null);
  const router = useRouter();

  if (currentStatus === "ACCEPTED") {
    return (
      <p className="text-sm text-accent">
        This submission has already been approved.
      </p>
    );
  }

  function handleApprove() {
    setError(null);
    setCreatedGeetSlug(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/submissions/${submissionId}/approve`, {
          method: "POST",
        });

        if (res.ok) {
          const data = await res.json();
          if (data.slug) {
            setCreatedGeetSlug(data.slug);
          }
          router.refresh();
        } else {
          const errorData = await res.json().catch(() => ({ error: "Unknown error" }));
          const errorMessage = errorData.error || errorData.message || "Unknown error";
          console.error("Failed to approve submission:", {
            status: res.status,
            statusText: res.statusText,
            error: errorData,
          });
          setError(`Failed to approve: ${errorMessage}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("Error approving submission:", error);
        setError(`Error: ${errorMessage}`);
      }
    });
  }

  return (
    <div className="space-y-3">
      <Button
        onClick={handleApprove}
        disabled={isPending}
        size="lg"
        className="w-full sm:w-auto"
      >
        {isPending ? (
          <>
            <span className="animate-spin mr-2">⏳</span>
            Approving...
          </>
        ) : (
          "✓ Approve & Create Geet"
        )}
      </Button>
      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-3">
            <p className="text-sm text-destructive font-medium">⚠ {error}</p>
          </CardContent>
        </Card>
      )}
      {createdGeetSlug && (
        <Card className="border-accent/50 bg-accent/10">
          <CardContent className="p-4">
            <p className="text-sm text-accent font-medium mb-2">
              ✓ Geet created successfully!
            </p>
            <Link
              href={`/geets/${createdGeetSlug}`}
              className="text-sm text-accent hover:text-accent/80 underline font-medium transition-colors inline-flex items-center gap-1"
            >
              View geet →
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
