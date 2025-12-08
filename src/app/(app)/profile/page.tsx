import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const session = await requireAuth();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      adminApplicationStatus: true,
      adminApplicationMessage: true,
      adminApplicationDate: true,
      createdAt: true,
    },
  });

  if (!user) {
    return <div>User not found</div>;
  }

  return (
    <section className="space-y-6">
      <header className="space-y-3 pb-4 border-b border-border">
        <h1 className="text-3xl font-bold text-foreground">Profile</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Manage your account information and settings.
        </p>
      </header>

      <ProfileForm user={user} />
    </section>
  );
}
