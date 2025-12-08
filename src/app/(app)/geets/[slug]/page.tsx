import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { GeetTabs } from "./GeetTabs";
import { SuggestEdit } from "./SuggestEdit";

type GeetPageProps = {
  params: Promise<{ slug: string }>;
};

function extractYouTubeId(url: string | null): string | null {
  if (!url) return null;
  
  // Handle various YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return null;
}

export default async function GeetPage({ params }: GeetPageProps) {
  await requireAuth(); // Protect this page
  const { slug } = await params;
  const geet = await prisma.geet.findUnique({
    where: { slug },
    include: {
      contents: true,
    },
  });

  if (!geet) {
    notFound();
  }

  const content = geet.contents[0] ?? null;
  const youtubeId = extractYouTubeId(geet.youtubeUrl);

  return (
    <section className="space-y-6">
      <header className="space-y-2 pb-4 border-b border-border">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Geet
        </p>
        <h1 className="text-3xl font-bold text-foreground">
          {geet.canonicalTitle ?? "Untitled geet"}
        </h1>
      </header>

      <GeetTabs
        hindi={content?.hindi}
        romanHindi={content?.romanHindi}
        english={content?.english}
      />

      {content?.message && (
        <div className="border border-border rounded-xl p-5 bg-card shadow-lg">
          <h2 className="text-sm font-semibold mb-3 text-foreground uppercase tracking-wide">
            💭 Message / Vichar
          </h2>
          <p className="text-sm text-foreground leading-relaxed">
            {content.message}
          </p>
        </div>
      )}

      {youtubeId && (
        <div className="border border-border rounded-xl p-5 bg-card shadow-lg">
          <h2 className="text-sm font-semibold mb-4 text-foreground uppercase tracking-wide">
            🎵 YouTube
          </h2>
          <div className="aspect-video w-full max-w-3xl rounded-lg overflow-hidden shadow-xl">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      )}

      <div className="border border-border rounded-xl p-5 bg-card shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              ✏️ Suggest an Edit
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Found an error or want to improve this geet? Submit your suggestion for review.
            </p>
          </div>
        </div>
        <SuggestEdit
          geetId={geet.id}
          currentTitle={geet.canonicalTitle}
          currentHindi={content?.hindi || null}
          currentRomanHindi={content?.romanHindi || null}
          currentEnglish={content?.english || null}
          currentMessage={content?.message || null}
          currentYoutubeUrl={geet.youtubeUrl}
        />
      </div>
    </section>
  );
}

