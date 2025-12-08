"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "./theme-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="nirankari-theme">
      <SessionProvider>{children}</SessionProvider>
    </ThemeProvider>
  );
}

