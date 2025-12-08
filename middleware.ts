import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // Log EVERY request to see if middleware is running at all
  console.log("=".repeat(50));
  console.log("🚨 MIDDLEWARE HIT:", path);
  console.log("=".repeat(50));
  
  // Only protect specific routes
  const protectedPaths = ["/library", "/geets", "/submit", "/admin"];
  const isProtected = protectedPaths.some(p => path.startsWith(p));
  
  if (!isProtected) {
    console.log("✅ Not a protected path, allowing");
    return NextResponse.next();
  }
  
  console.log("🔒 Protected path detected, checking token...");
  
  const token = await getToken({ 
    req: request,
    secret: process.env.NEXTAUTH_SECRET 
  });
  
  console.log("🔑 Token result:", {
    hasToken: !!token,
    tokenEmail: token?.email || "none",
  });
  
  if (!token) {
    console.log("❌ NO TOKEN - Redirecting to /auth/login");
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(loginUrl);
  }
  
  console.log("✅ TOKEN EXISTS - Allowing access");
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

