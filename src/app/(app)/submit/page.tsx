import { requireAuth } from "@/lib/auth";
import SubmitForm from "./SubmitForm";

export default async function SubmitPage() {
  await requireAuth(); // Protect this page

  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-border">
        <h1 className="text-3xl font-bold text-foreground">Submit a Geet / Translation</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Share lyrics or translations you know. An admin will review and add
          them to the repository.
        </p>
        <div className="border border-accent/50 rounded-lg p-4 bg-accent/10">
          <p className="text-xs text-accent font-medium">
            ℹ️ Your submission will be reviewed by sevadaars before appearing in the library.
          </p>
        </div>
      </header>

      <SubmitForm />
    </section>
  );
}

