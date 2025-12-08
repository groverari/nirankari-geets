import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SubmissionNotFound() {
  return (
    <section className="space-y-6">
      <Card className="p-12 text-center">
        <div className="text-6xl mb-4">📋</div>
        <h1 className="text-3xl font-bold mb-3 text-foreground">Submission Not Found</h1>
        <p className="text-sm text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
          The submission you're looking for doesn't exist or may have been removed.
        </p>
        <Button asChild size="lg">
          <Link href="/admin/submissions">Back to Submissions</Link>
        </Button>
      </Card>
    </section>
  );
}

