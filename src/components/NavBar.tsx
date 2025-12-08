"use client";

import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Moon, Sun, Settings, FileText, Users } from "lucide-react";

export function NavBar() {
  const { data: session, update } = useSession();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isAdmin, setIsAdmin] = useState(false);

  // Check admin status from session and also verify with API
  useEffect(() => {
    if (!session?.user) {
      setIsAdmin(false);
      return;
    }

    const checkAdmin = async () => {
      const sessionRole = session.user.role;
      const sessionIsAdmin = sessionRole === "ADMIN";
      
      // If session says admin, trust it
      if (sessionIsAdmin) {
        setIsAdmin(true);
        return;
      }

      // Otherwise, double-check with the API to handle stale sessions
      try {
        const res = await fetch("/api/profile");
        if (res.ok) {
          const user = await res.json();
          if (user.role === "ADMIN") {
            setIsAdmin(true);
            // Update the session to reflect the new role
            await update();
          } else {
            setIsAdmin(false);
          }
        } else {
          // Fallback to session role if API fails
          setIsAdmin(sessionIsAdmin);
        }
      } catch (error) {
        // Fallback to session role on error
        setIsAdmin(sessionIsAdmin);
      }
    };

    checkAdmin();
  }, [session, update]);

  // Hide nav on auth pages
  if (pathname.startsWith("/auth")) return null;

  if (!session?.user) return null;

  const links = [
    { href: "/library", label: "Library" },
    { href: "/submit", label: "Submit" },
  ];

  return (
    <nav className="w-full border-b-2 border-black/20 bg-[#87CEEB] dark:bg-[#001f3f] sticky top-0 z-50 shadow-lg">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3.5">
        <Link 
          href="/library" 
          className="flex items-center gap-3 font-bold text-lg text-black dark:text-white hover:opacity-80 transition-opacity tracking-tight"
        >
          <div className="relative w-10 h-10 rounded-full border-2 border-black dark:border-white bg-white dark:bg-[#001f3f] flex items-center justify-center overflow-hidden">
            <Image
              src="/nirankari-logo.png"
              alt="Sant Nirankari Mission Logo"
              width={36}
              height={36}
              className="object-contain"
              priority
            />
          </div>
          <span className="hidden sm:inline">Nirankari Geets</span>
        </Link>

        <div className="flex items-center gap-6">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-semibold transition-all relative",
                  active 
                    ? "text-black dark:text-white" 
                    : "text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white"
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-black dark:bg-white rounded-full" />
                )}
              </Link>
            );
          })}

          {isAdmin && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "text-sm font-semibold border-black/30 dark:border-white/30 bg-white/50 dark:bg-[#001f3f]/50",
                    pathname.startsWith("/admin") && "bg-white dark:bg-[#001f3f] border-black dark:border-white"
                  )}
                >
                  <Settings className="h-4 w-4 mr-1.5" />
                  Admin
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Admin Panel</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/admin/submissions" className="flex items-center">
                    <FileText className="mr-2 h-4 w-4" />
                    Submissions
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/applications" className="flex items-center">
                    <Users className="mr-2 h-4 w-4" />
                    Admin Applications
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <div className="flex items-center gap-3 pl-3 border-l-2 border-black/20 dark:border-white/20">
            <Link
              href="/profile"
              className={cn(
                "text-xs text-black/70 dark:text-white/70 hidden md:block text-right transition-colors",
                pathname === "/profile" && "text-black dark:text-white"
              )}
            >
              <div className="font-semibold text-black dark:text-white hover:opacity-80">
                {session.user.name || session.user.email}
              </div>
              {session.user.name && (
                <div className="text-black/60 dark:text-white/60 text-[10px]">{session.user.email}</div>
              )}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-9 h-9 p-0 relative border-black/30 dark:border-white/30 bg-white/50 dark:bg-[#001f3f]/50"
                >
                  <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-black dark:text-white" />
                  <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-black dark:text-white" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem 
                  onClick={() => setTheme("light")}
                  className={cn(theme === "light" && "bg-accent text-accent-foreground")}
                >
                  <Sun className="mr-2 h-4 w-4" />
                  <span>Light</span>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setTheme("dark")}
                  className={cn(theme === "dark" && "bg-accent text-accent-foreground")}
                >
                  <Moon className="mr-2 h-4 w-4" />
                  <span>Dark</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              onClick={() => signOut({ callbackUrl: "/" })}
              variant="outline"
              size="sm"
              className="border-black/30 dark:border-white/30 bg-white/50 dark:bg-[#001f3f]/50 text-black dark:text-white font-semibold hover:bg-white dark:hover:bg-[#001f3f]"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}

