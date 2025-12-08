import { getServerSession } from "next-auth";
import { authOptions } from "./authOptions";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/auth/login");
  }
  
  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();
  
  // Check role from session
  let isAdmin = session.user.role === "ADMIN";
  
  // Double-check from database in case session is stale
  if (!isAdmin && session.user.id) {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });
    isAdmin = dbUser?.role === "ADMIN";
  }
  
  if (!isAdmin) {
    redirect("/library?error=admin_required");
  }
  
  return session;
}

export async function getSession() {
  return await getServerSession(authOptions);
}

