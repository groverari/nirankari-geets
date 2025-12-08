"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function SubmitForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const title = formData.get("title")?.toString() || null;
    const hindi = formData.get("hindi")?.toString() || null;
    const romanHindi = formData.get("romanHindi")?.toString() || null;
    const english = formData.get("english")?.toString() || null;

    // Frontend validation: require at least one of title/lyrics
    if (!title && !hindi && !romanHindi && !english) {
      setError("Please provide at least a title or some lyrics (Hindi, Roman Hindi, or English).");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      submittedTitle: title,
      submittedHindi: hindi,
      submittedRomanHindi: romanHindi,
      submittedEnglish: english,
      submittedMessage: formData.get("message")?.toString() || null,
      submittedYoutubeUrl: formData.get("youtubeUrl")?.toString() || null,
      notes: formData.get("notes")?.toString() || null,
    };

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit geet.");
      }

      setSuccess("Thank you! Your submission has been received for review.");
      formRef.current?.reset();
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <CardContent className="space-y-5 pt-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide" htmlFor="title">
              Title (as you know it)
            </label>
            <Input
              id="title"
              name="title"
              type="text"
              placeholder="e.g., Tu Hi Nirankar"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide" htmlFor="hindi">
              Hindi lyrics (Devanagari)
            </label>
            <Textarea
              id="hindi"
              name="hindi"
              rows={4}
              placeholder="तू ही निरंकार..."
            />
          </div>

          <div className="space-y-2">
            <label
              className="text-xs font-semibold text-foreground uppercase tracking-wide"
              htmlFor="romanHindi"
            >
              Roman Hindi (Hindi written in English letters)
            </label>
            <Textarea
              id="romanHindi"
              name="romanHindi"
              rows={4}
              placeholder="tu hi nirankar, main tera pyar..."
            />
          </div>

          <div className="space-y-2">
            <label
              className="text-xs font-semibold text-foreground uppercase tracking-wide"
              htmlFor="english"
            >
              English translation
            </label>
            <Textarea
              id="english"
              name="english"
              rows={4}
              placeholder="You alone are formless..."
            />
          </div>

          <div className="space-y-2">
            <label
              className="text-xs font-semibold text-foreground uppercase tracking-wide"
              htmlFor="message"
            >
              Message / vichar (optional)
            </label>
            <Textarea
              id="message"
              name="message"
              rows={3}
              placeholder="What is the core message of this geet?"
            />
          </div>

          <div className="space-y-2">
            <label
              className="text-xs font-semibold text-foreground uppercase tracking-wide"
              htmlFor="youtubeUrl"
            >
              YouTube link (optional)
            </label>
            <Input
              id="youtubeUrl"
              name="youtubeUrl"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide" htmlFor="notes">
              Notes (optional)
            </label>
            <Textarea
              id="notes"
              name="notes"
              rows={2}
              placeholder="Any extra info: where you heard it, first line, etc."
            />
          </div>

          {success && (
            <Card className="border-accent/50 bg-accent/10">
              <CardContent className="p-4 space-y-3">
                <p className="text-sm text-accent font-medium">
                  ✓ {success}
                </p>
                <div className="flex gap-3 pt-2 border-t border-accent/30">
                  <Link
                    href="/submit"
                    className="text-xs text-accent hover:text-accent/80 underline font-medium transition-colors"
                  >
                    Submit another →
                  </Link>
                  <span className="text-xs text-muted-foreground">|</span>
                  <Link
                    href="/library"
                    className="text-xs text-accent hover:text-accent/80 underline font-medium transition-colors"
                  >
                    Go to library →
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {error && (
            <Card className="border-destructive/50 bg-destructive/10">
              <CardContent className="p-4">
                <p className="text-sm text-destructive font-medium">
                  ⚠ {error}
                </p>
              </CardContent>
            </Card>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Submitting...
              </>
            ) : (
              "Submit for Review"
            )}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}

