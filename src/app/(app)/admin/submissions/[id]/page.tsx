import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ApproveButton } from "./ApproveButton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type AdminSubmissionPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminSubmissionPage({
  params,
}: AdminSubmissionPageProps) {
  await requireAdmin(); // Protect this page - redirects non-admins
  
  const { id } = await params;
  const submission = await prisma.submission.findUnique({
    where: { id },
    include: {
      submittedBy: true,
      geet: true,
    },
  });

  if (!submission) {
    notFound();
  }

  const createdAt = new Date(submission.createdAt).toLocaleString();

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    if (status === "ACCEPTED") return "default";
    if (status === "REJECTED") return "destructive";
    return "secondary";
  };

  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-border">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Submission Detail
        </p>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold text-foreground">
            {submission.submittedTitle || "(Untitled submission)"}
          </h1>
          <Badge variant={getStatusVariant(submission.status)} className="text-xs uppercase tracking-wide">
            {submission.status}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span>
            <span className="font-medium text-foreground">Type:</span>{" "}
            <Badge variant="outline" className="text-[10px] uppercase tracking-wide ml-1">
              {submission.type === "EDIT_SUGGESTION"
                ? "Edit Suggestion"
                : submission.type === "TRANSLATION"
                ? "Translation"
                : "New Geet"}
            </Badge>
          </span>
          <span>•</span>
          <span>
            <span className="font-medium text-foreground">From:</span> {submission.submittedBy?.email || "Unknown"}
          </span>
          <span>•</span>
          <span>{createdAt}</span>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <h2 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">Hindi</h2>
            <pre className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
              {submission.submittedHindi || "No Hindi lyrics provided."}
            </pre>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <h2 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">Roman Hindi</h2>
            <pre className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
              {submission.submittedRomanHindi ||
                "No Roman Hindi lyrics provided."}
            </pre>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <h2 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">English</h2>
            <pre className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">
              {submission.submittedEnglish || "No English translation provided."}
            </pre>
          </CardContent>
        </Card>
      </div>

      {submission.submittedMessage && (
        <Card>
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">💭 Message / Vichar</h2>
            <p className="text-sm text-foreground leading-relaxed">
              {submission.submittedMessage}
            </p>
          </CardContent>
        </Card>
      )}

      {submission.submittedYoutubeUrl && (
        <Card>
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">🎵 YouTube Link</h2>
            <a
              href={submission.submittedYoutubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary text-sm hover:text-primary/80 underline transition-colors break-all"
            >
              {submission.submittedYoutubeUrl}
            </a>
          </CardContent>
        </Card>
      )}

      {submission.notes && (
        <Card>
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">📝 Notes</h2>
            <p className="text-sm text-foreground leading-relaxed">{submission.notes}</p>
          </CardContent>
        </Card>
      )}

      <Card className="border-accent/50 bg-accent/10">
        <CardContent className="p-5">
          <p className="text-xs text-accent mb-4 leading-relaxed">
            <strong className="font-semibold">What will happen when you click Approve:</strong>
            <br />
            {submission.type === "EDIT_SUGGESTION" ? (
              <>
                The existing geet will be updated with the suggested changes. Only fields
                that were provided in the suggestion will be updated. The submission will
                be marked as accepted.
              </>
            ) : (
              <>
                A new geet will be created and published in the library. The submission
                will be marked as accepted and linked to the new geet.
              </>
            )}
          </p>
          <ApproveButton submissionId={submission.id} currentStatus={submission.status} />
        </CardContent>
      </Card>
    </section>
  );
}
