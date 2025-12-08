"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

type GeetTabsProps = {
  hindi: string | null;
  romanHindi: string | null;
  english: string | null;
};

export function GeetTabs({ hindi, romanHindi, english }: GeetTabsProps) {
  const hasHindi = !!hindi;
  const hasRoman = !!romanHindi;
  const hasEnglish = !!english;

  // Determine initial tab
  const getInitialTab = (): "hindi" | "roman" | "english" => {
    if (hasHindi) return "hindi";
    if (hasRoman) return "roman";
    if (hasEnglish) return "english";
    return "hindi";
  };

  const [activeTab, setActiveTab] = useState<"hindi" | "roman" | "english">(getInitialTab);

  // If current tab becomes unavailable, switch to first available
  useEffect(() => {
    const tabs = [
      { id: "hindi" as const, available: hasHindi },
      { id: "roman" as const, available: hasRoman },
      { id: "english" as const, available: hasEnglish },
    ];
    
    const currentTab = tabs.find((t) => t.id === activeTab);
    if (currentTab && !currentTab.available) {
      const firstAvailable = tabs.find((t) => t.available);
      if (firstAvailable) {
        setActiveTab(firstAvailable.id);
      }
    }
  }, [activeTab, hasHindi, hasRoman, hasEnglish]);

  const tabs = [
    {
      id: "hindi" as const,
      label: "Hindi",
      content: hindi,
      available: hasHindi,
    },
    {
      id: "roman" as const,
      label: "Roman Hindi",
      content: romanHindi,
      available: hasRoman,
    },
    {
      id: "english" as const,
      label: "English",
      content: english,
      available: hasEnglish,
    },
  ];

  const activeTabData = tabs.find((t) => t.id === activeTab);

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card shadow-lg">
      <div className="flex border-b border-border bg-muted/50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => tab.available && setActiveTab(tab.id)}
            disabled={!tab.available}
            className={cn(
              "flex-1 px-4 py-3 text-sm font-semibold transition-all relative",
              activeTab === tab.id
                ? "text-primary"
                : tab.available
                ? "text-muted-foreground hover:text-foreground hover:bg-muted"
                : "text-muted-foreground cursor-not-allowed opacity-50"
            )}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        ))}
      </div>
      <div className="p-6 min-h-[200px] bg-card">
        {activeTabData?.available && activeTabData.content ? (
          <pre className="whitespace-pre-wrap text-sm text-foreground leading-relaxed font-sans">
            {activeTabData.content}
          </pre>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p className="text-sm">No content available for this tab.</p>
          </div>
        )}
      </div>
    </div>
  );
}

