import Image from "next/image";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LandingNavBar } from "@/components/LandingNavBar";
import { BookOpen, Search, Upload, Users, Sparkles, Library } from "lucide-react";

export default async function Home() {
  const session = await getSession();
  const isAuthenticated = !!session?.user;

  return (
    <div className="min-h-screen bg-background">
      <LandingNavBar />
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#87CEEB] via-[#B0E0E6] to-white dark:from-[#001f3f] dark:via-[#003366] dark:to-[#000f23]">
        <div className="absolute inset-0 bg-grid-pattern opacity-5 dark:opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
          <div className="flex flex-col items-center text-center space-y-8">
            {/* Logo */}
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white dark:border-[#001f3f] bg-white dark:bg-[#001f3f] flex items-center justify-center overflow-hidden shadow-2xl">
              <Image
                src="/nirankari-logo.png"
                alt="Sant Nirankari Mission Logo"
                width={120}
                height={120}
                className="object-contain"
                priority
              />
            </div>

            {/* Heading */}
            <div className="space-y-4 max-w-3xl">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight">
                Nirankari Geets
              </h1>
              <p className="text-xl sm:text-2xl text-muted-foreground leading-relaxed">
                Discover, explore, and contribute to the sacred collection of Nirankari geets
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              {isAuthenticated ? (
                <>
                  <Button asChild size="lg" className="text-lg px-8 py-6">
                    <Link href="/library">
                      <Library className="mr-2 h-5 w-5" />
                      Browse Library
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="text-lg px-8 py-6">
                    <Link href="/submit">
                      <Upload className="mr-2 h-5 w-5" />
                      Submit a Geet
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild size="lg" className="text-lg px-8 py-6">
                    <Link href="/auth/login">
                      Get Started
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="text-lg px-8 py-6">
                    <Link href="/auth/register">
                      Create Account
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-24 lg:py-32 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
              Everything you need
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A comprehensive platform for accessing and contributing to the Nirankari geet collection
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Feature 1 */}
            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Powerful Search</CardTitle>
                <CardDescription className="text-base">
                  Search geets by title, lyrics, or meaning in Hindi, Roman Hindi, or English
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 2 */}
            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                  <BookOpen className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle className="text-xl">Rich Library</CardTitle>
                <CardDescription className="text-base">
                  Access a curated collection of published geets with multiple content formats
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 3 */}
            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Upload className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-xl">Easy Submission</CardTitle>
                <CardDescription className="text-base">
                  Contribute new geets with multiple versions and meanings for community review
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 4 */}
            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Multiple Formats</CardTitle>
                <CardDescription className="text-base">
                  Each geet includes Hindi, Roman Hindi, and English translations
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 5 */}
            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle className="text-xl">Community Driven</CardTitle>
                <CardDescription className="text-base">
                  All submissions are reviewed by administrators to maintain quality
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Feature 6 */}
            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Library className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-xl">Organized Collection</CardTitle>
                <CardDescription className="text-base">
                  Browse by canonical titles with easy navigation and filtering options
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-24 lg:py-32 bg-gradient-to-br from-muted/50 to-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            {isAuthenticated ? "Ready to explore?" : "Join our community"}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {isAuthenticated
              ? "Start browsing the library or submit your first geet contribution"
              : "Create an account to access the full library and contribute to the collection"}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            {isAuthenticated ? (
              <>
                <Button asChild size="lg" className="text-lg px-8 py-6">
                  <Link href="/library">
                    <Library className="mr-2 h-5 w-5" />
                    Browse Library
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="text-lg px-8 py-6">
                  <Link href="/submit">
                    <Upload className="mr-2 h-5 w-5" />
                    Submit a Geet
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg" className="text-lg px-8 py-6">
                  <Link href="/auth/register">
                    Create Account
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="text-lg px-8 py-6">
                  <Link href="/auth/login">
                    Sign In
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center space-y-4 text-center">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full border-2 border-foreground/20 bg-background flex items-center justify-center overflow-hidden">
                <Image
                  src="/nirankari-logo.png"
                  alt="Sant Nirankari Mission Logo"
                  width={36}
                  height={36}
                  className="object-contain"
                />
              </div>
              <span className="font-semibold text-foreground">Nirankari Geets</span>
            </div>
            <p className="text-sm text-muted-foreground">
              A platform for the Sant Nirankari Mission community
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
