"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type SuggestEditProps = {
  geetId: string;
  currentTitle: string | null;
  currentHindi: string | null;
  currentRomanHindi: string | null;
  currentEnglish: string | null;
  currentMessage: string | null;
  currentYoutubeUrl: string | null;
};

export function SuggestEdit({
  geetId,
  currentTitle,
  currentHindi,
  currentRomanHindi,
  currentEnglish,
  currentMessage,
  currentYoutubeUrl,
}: SuggestEditProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    hindi: "",
    romanHindi: "",
    english: "",
    message: "",
    youtubeUrl: "",
    notes: "",
  });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    // Check if at least one field has been changed
    const hasChanges =
      (formData.title && formData.title.trim() !== (currentTitle || "")) ||
      (formData.hindi && formData.hindi.trim() !== (currentHindi || "")) ||
      (formData.romanHindi && formData.romanHindi.trim() !== (currentRomanHindi || "")) ||
      (formData.english && formData.english.trim() !== (currentEnglish || "")) ||
      (formData.message && formData.message.trim() !== (currentMessage || "")) ||
      (formData.youtubeUrl && formData.youtubeUrl.trim() !== (currentYoutubeUrl || ""));

    if (!hasChanges && !formData.notes.trim()) {
      setError("Please provide at least one change or add notes explaining your suggestion.");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      type: "EDIT_SUGGESTION",
      geetId,
      submittedTitle: formData.title.trim() || null,
      submittedHindi: formData.hindi.trim() || null,
      submittedRomanHindi: formData.romanHindi.trim() || null,
      submittedEnglish: formData.english.trim() || null,
      submittedMessage: formData.message.trim() || null,
      submittedYoutubeUrl: formData.youtubeUrl.trim() || null,
      notes: formData.notes.trim() || null,
    };

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit edit suggestion");
        setIsSubmitting(false);
        return;
      }

      setSuccess("Thank you! Your edit suggestion has been submitted for review.");
      setIsOpen(false);
      // Reset form
      setFormData({
        title: "",
        hindi: "",
        romanHindi: "",
        english: "",
        message: "",
        youtubeUrl: "",
        notes: "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        variant="outline"
        className="w-full sm:w-auto"
      >
        ✏️ Suggest an Edit
      </Button>
    );
  }

  return (
    <Card className="border-accent/50">
      <CardHeader>
        <CardTitle>Suggest an Edit</CardTitle>
        <CardDescription>
          Propose changes to this geet. Only include the fields you want to change.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-foreground">
              Title
            </label>
            <Input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder={currentTitle || "Title"}
            />
            {currentTitle && (
              <p className="text-xs text-muted-foreground">Current: {currentTitle}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="hindi" className="text-sm font-medium text-foreground">
              Hindi
            </label>
            <Textarea
              id="hindi"
              value={formData.hindi}
              onChange={(e) => setFormData({ ...formData, hindi: e.target.value })}
              placeholder={currentHindi || "Hindi lyrics"}
              rows={4}
            />
            {currentHindi && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                Current: {currentHindi.substring(0, 100)}...
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="romanHindi" className="text-sm font-medium text-foreground">
              Roman Hindi
            </label>
            <Textarea
              id="romanHindi"
              value={formData.romanHindi}
              onChange={(e) => setFormData({ ...formData, romanHindi: e.target.value })}
              placeholder={currentRomanHindi || "Roman Hindi lyrics"}
              rows={4}
            />
            {currentRomanHindi && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                Current: {currentRomanHindi.substring(0, 100)}...
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="english" className="text-sm font-medium text-foreground">
              English
            </label>
            <Textarea
              id="english"
              value={formData.english}
              onChange={(e) => setFormData({ ...formData, english: e.target.value })}
              placeholder={currentEnglish || "English translation"}
              rows={4}
            />
            {currentEnglish && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                Current: {currentEnglish.substring(0, 100)}...
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="message" className="text-sm font-medium text-foreground">
              Message / Vichar
            </label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder={currentMessage || "Message or thoughts"}
              rows={3}
            />
            {currentMessage && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                Current: {currentMessage.substring(0, 100)}...
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="youtubeUrl" className="text-sm font-medium text-foreground">
              YouTube URL
            </label>
            <Input
              id="youtubeUrl"
              type="url"
              value={formData.youtubeUrl}
              onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
              placeholder={currentYoutubeUrl || "https://youtube.com/..."}
            />
            {currentYoutubeUrl && (
              <p className="text-xs text-muted-foreground">Current: {currentYoutubeUrl}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium text-foreground">
              Notes (Optional)
            </label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Explain your suggested changes..."
              rows={3}
            />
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

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Submitting..." : "Submit Suggestion"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsOpen(false);
                setError(null);
                setSuccess(null);
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

