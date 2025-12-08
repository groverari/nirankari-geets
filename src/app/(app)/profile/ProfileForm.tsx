"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type User = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  adminApplicationStatus: string | null;
  adminApplicationMessage: string | null;
  adminApplicationDate: Date | null;
  createdAt: Date;
};

type ProfileFormProps = {
  user: User;
};

export function ProfileForm({ user: initialUser }: ProfileFormProps) {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();
  const [isPending, startTransition] = useTransition();
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: initialUser.name || "",
    email: initialUser.email,
  });
  
  // Ensure name is required - if user doesn't have a name, show error
  useEffect(() => {
    if (!initialUser.name || initialUser.name.trim().length === 0) {
      setError("Please set your name in your profile. Name is required.");
    }
  }, [initialUser.name]);

  const [adminApplication, setAdminApplication] = useState({
    message: initialUser.adminApplicationMessage || "",
  });

  async function handleProfileUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to update profile");
          return;
        }

        setSuccess("Profile updated successfully");
        router.refresh();
        // Update session if email changed
        if (formData.email !== initialUser.email) {
          await updateSession();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    });
  }

  async function handleAdminApplication(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsApplying(true);

    try {
      const res = await fetch("/api/profile/admin-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: adminApplication.message,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit admin application");
        return;
      }

      setSuccess("Admin application submitted successfully!");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsApplying(false);
    }
  }

  const isAdmin = initialUser.role === "ADMIN";
  const hasPendingApplication =
    initialUser.adminApplicationStatus === "PENDING";
  const hasApprovedApplication =
    initialUser.adminApplicationStatus === "APPROVED";
  const hasRejectedApplication =
    initialUser.adminApplicationStatus === "REJECTED";
  const canApply = !isAdmin && !hasPendingApplication;

  return (
    <div className="space-y-6">
      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-foreground">
                Name <span className="text-destructive">*</span>
              </label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Your name"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </div>

            <div className="text-xs text-muted-foreground">
              Member since: {new Date(initialUser.createdAt).toLocaleDateString()}
            </div>

            {error && (
              <div className="p-3 rounded-lg border border-destructive/50 bg-destructive/10">
                <p className="text-sm text-destructive font-medium">{error}</p>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-lg border border-accent/50 bg-accent/10">
                <p className="text-sm text-accent font-medium">{success}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isPending}
            >
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Admin Application */}
      {isAdmin ? (
        <Card className="border-accent/50 bg-accent/10">
          <CardHeader>
            <CardTitle className="text-accent">Administrator</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground">
              You have administrator privileges.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Apply to be an Administrator</CardTitle>
            <CardDescription>
              Submit an application to request administrator privileges. Your application will be reviewed by existing administrators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasPendingApplication && (
              <Card className="border-accent/50 bg-accent/10">
                <CardContent className="p-4">
                  <p className="text-sm text-accent font-medium mb-1">
                    Application Pending
                  </p>
                  <p className="text-xs text-foreground">
                    Your admin application is currently under review. You'll be
                    notified once a decision has been made.
                  </p>
                  {initialUser.adminApplicationMessage && (
                    <div className="mt-3 pt-3 border-t border-accent/30">
                      <p className="text-xs text-muted-foreground mb-1 font-medium">
                        Your application message:
                      </p>
                      <p className="text-sm text-foreground">
                        {initialUser.adminApplicationMessage}
                      </p>
                    </div>
                  )}
                  {initialUser.adminApplicationDate && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Applied on:{" "}
                      {new Date(initialUser.adminApplicationDate).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {hasApprovedApplication && (
              <Card className="border-accent/50 bg-accent/10">
                <CardContent className="p-4">
                  <p className="text-sm text-accent font-medium mb-1">
                    Application Approved
                  </p>
                  <p className="text-xs text-foreground">
                    Your admin application has been approved! Please log out and
                    log back in to activate your administrator privileges.
                  </p>
                </CardContent>
              </Card>
            )}

            {hasRejectedApplication && (
              <Card className="border-destructive/50 bg-destructive/10">
                <CardContent className="p-4">
                  <p className="text-sm text-destructive font-medium mb-1">
                    Application Rejected
                  </p>
                  <p className="text-xs text-foreground">
                    Your admin application was not approved. You can submit a new
                    application if you'd like to try again.
                  </p>
                </CardContent>
              </Card>
            )}

            {canApply && (
              <form onSubmit={handleAdminApplication} className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="adminMessage"
                    className="text-sm font-semibold text-foreground"
                  >
                    Why do you want to become an administrator? <span className="text-destructive">*</span>
                  </label>
                  <Textarea
                    id="adminMessage"
                    value={adminApplication.message}
                    onChange={(e) =>
                      setAdminApplication({
                        ...adminApplication,
                        message: e.target.value,
                      })
                    }
                    rows={4}
                    required
                    placeholder="Please explain why you would like administrator privileges..."
                    className="min-h-[100px]"
                  />
                  <p className="text-xs text-muted-foreground">
                    This field is required. Please provide a detailed explanation of why you want administrator access.
                  </p>
                </div>

                {error && (
                  <div className="p-3 rounded-lg border border-destructive/50 bg-destructive/10">
                    <p className="text-sm text-destructive font-medium">{error}</p>
                  </div>
                )}
                {success && (
                  <div className="p-3 rounded-lg border border-accent/50 bg-accent/10">
                    <p className="text-sm text-accent font-medium">{success}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isApplying}
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  {isApplying ? "Submitting..." : "Apply to be an Admin"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
