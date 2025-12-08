"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type GeetContent = {
  id: string;
  hindi: string | null;
  romanHindi: string | null;
  english: string | null;
  message: string | null;
};

type Geet = {
  id: string;
  canonicalTitle: string | null;
  slug: string;
  youtubeUrl: string | null;
  contents: GeetContent[];
};

type SearchableLibraryProps = {
  initialGeets: Geet[];
  initialQuery?: string;
};

function normalizeSearch(text: string | null | undefined): string {
  return (text || "").toLowerCase().trim();
}

function matchesSearch(geet: Geet, searchQuery: string): boolean {
  if (!searchQuery) return true;

  const query = normalizeSearch(searchQuery);
  const title = normalizeSearch(geet.canonicalTitle);

  if (title.includes(query)) return true;

  // Check all contents for matches
  for (const content of geet.contents) {
    if (
      normalizeSearch(content.hindi).includes(query) ||
      normalizeSearch(content.romanHindi).includes(query) ||
      normalizeSearch(content.english).includes(query) ||
      normalizeSearch(content.message).includes(query)
    ) {
      return true;
    }
  }

  return false;
}

export function SearchableLibrary({
  initialGeets,
  initialQuery = "",
}: SearchableLibraryProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced URL update using History API (doesn't trigger server re-renders)
  // Updates after 1000ms of no typing for sharing/bookmarking
  const updateURL = useCallback((query: string) => {
    // Clear existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer
    debounceTimerRef.current = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (query.trim()) {
        params.set("q", query.trim());
      } else {
        params.delete("q");
      }
      const newUrl = params.toString()
        ? `/library?${params.toString()}`
        : "/library";
      // Use History API to update URL without triggering server re-render
      window.history.pushState({}, "", newUrl);
    }, 1000); // Increased debounce to 1 second to reduce URL updates
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Filter geets client-side - instant, no network delay
  const filteredGeets = useMemo(() => {
    if (!searchQuery.trim()) {
      return initialGeets;
    }
    return initialGeets.filter((geet) => matchesSearch(geet, searchQuery));
  }, [initialGeets, searchQuery]);

  // Update URL when search query changes (debounced)
  useEffect(() => {
    updateURL(searchQuery);
  }, [searchQuery, updateURL]);

  const hasQuery = searchQuery.trim().length > 0;

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
        <div className="relative flex-1">
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or line (e.g., tu hi nirankar)..."
            className="w-full"
          />
          {searchQuery && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs pointer-events-none">
              🔍
            </span>
          )}
        </div>
        {hasQuery && (
          <Button
            asChild
            variant="outline"
            onClick={() => setSearchQuery("")}
          >
            <Link href="/library">Clear</Link>
          </Button>
        )}
      </div>

      {filteredGeets.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="text-4xl mb-3">📚</div>
          <p className="text-sm text-muted-foreground">
            {hasQuery ? (
              <>
                No geets matched your search for{" "}
                <span className="font-semibold text-foreground">
                  &ldquo;{searchQuery}&rdquo;
                </span>
                . Try a different line, spelling, or part of the geet.
              </>
            ) : (
              <>No geets found yet. Add one via the Submit page.</>
            )}
          </p>
        </Card>
      ) : (
        <>
          {hasQuery && (
            <p className="text-sm text-muted-foreground mb-4">
              Found <span className="font-semibold text-foreground">{filteredGeets.length}</span>{" "}
              {filteredGeets.length === 1 ? "geet" : "geets"} matching &ldquo;
              <span className="font-medium text-foreground">{searchQuery}</span>
              &rdquo;
            </p>
          )}
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredGeets.map((geet) => {
              const content = geet.contents[0];
              const hasHindi = !!content?.hindi;
              const hasRoman = !!content?.romanHindi;
              const hasEnglish = !!content?.english;
              const hasMessage = !!content?.message;

              return (
                <li key={geet.id}>
                  <Card className="hover:shadow-lg transition-all group cursor-pointer h-full">
                    <Link href={`/geets/${geet.slug}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors flex-1 line-clamp-2">
                            {geet.canonicalTitle ?? "Untitled geet"}
                          </h3>
                          <span className="text-muted-foreground group-hover:text-primary transition-colors text-xs mt-0.5 flex-shrink-0">
                            →
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {hasHindi && (
                            <Badge variant="outline" className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 bg-blue-700 text-white border-blue-700">
                              Hindi
                            </Badge>
                          )}
                          {hasRoman && (
                            <Badge variant="outline" className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 bg-blue-600 text-white border-blue-600">
                              Roman
                            </Badge>
                          )}
                          {hasEnglish && (
                            <Badge variant="outline" className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 bg-blue-500 text-white border-blue-500">
                              English
                            </Badge>
                          )}
                          {hasMessage && (
                            <Badge variant="outline" className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 bg-blue-400 text-white border-blue-400">
                              Message
                            </Badge>
                          )}
                          {geet.youtubeUrl && (
                            <Badge variant="outline" className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 bg-blue-300 text-blue-900 border-blue-300">
                              🎵
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Link>
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
