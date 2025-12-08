import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

type RouteParams = {
  params: Promise<{ id: string }>;
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);

    // Debug logging to understand session structure
    console.log("Session debug:", {
      hasSession: !!session,
      hasUser: !!session?.user,
      userId: session?.user?.id,
      userEmail: session?.user?.email,
      userRole: session?.user?.role,
      roleType: typeof session?.user?.role,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized", message: "No session found" },
        { status: 401 }
      );
    }

    // Check role from session, and also verify from database as fallback
    let isAdmin = session.user.role === "ADMIN";
    
    // Double-check role from database in case session is stale
    if (!isAdmin && session.user.id) {
      const dbUser = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { role: true },
      });
      isAdmin = dbUser?.role === "ADMIN";
      
      if (isAdmin) {
        console.log("⚠️ Session role mismatch - user is ADMIN in DB but not in session. User may need to re-login.");
      }
    }

    if (!isAdmin) {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: `Access denied. Required role: ADMIN, Current role: ${session.user.role || "none"}`,
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const submissionId = id;

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
    });

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    if (submission.status === "ACCEPTED") {
      return NextResponse.json(
        { success: true, message: "Already accepted" },
        { status: 200 }
      );
    }

    // Handle EDIT_SUGGESTION type - update existing geet
    if (submission.type === "EDIT_SUGGESTION") {
      if (!submission.geetId) {
        return NextResponse.json(
          { error: "Geet ID is required for edit suggestions" },
          { status: 400 }
        );
      }

      const existingGeet = await prisma.geet.findUnique({
        where: { id: submission.geetId },
        include: { contents: true },
      });

      if (!existingGeet) {
        return NextResponse.json(
          { error: "Geet not found" },
          { status: 404 }
        );
      }

      // Update geet with new values (only update fields that were provided)
      const updatedGeet = await prisma.geet.update({
        where: { id: submission.geetId },
        data: {
          canonicalTitle: submission.submittedTitle ?? existingGeet.canonicalTitle,
          youtubeUrl: submission.submittedYoutubeUrl ?? existingGeet.youtubeUrl,
        },
      });

      // Update or create content
      const existingContent = existingGeet.contents[0];
      if (existingContent) {
        await prisma.geetContent.update({
          where: { id: existingContent.id },
          data: {
            hindi: submission.submittedHindi ?? existingContent.hindi,
            romanHindi: submission.submittedRomanHindi ?? existingContent.romanHindi,
            english: submission.submittedEnglish ?? existingContent.english,
            message: submission.submittedMessage ?? existingContent.message,
          },
        });
      } else {
        await prisma.geetContent.create({
          data: {
            geetId: submission.geetId,
            hindi: submission.submittedHindi ?? null,
            romanHindi: submission.submittedRomanHindi ?? null,
            english: submission.submittedEnglish ?? null,
            message: submission.submittedMessage ?? null,
          },
        });
      }

      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: "ACCEPTED",
          reviewedById: session.user.id,
          reviewedAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        geetId: updatedGeet.id,
        slug: updatedGeet.slug,
        message: "Edit suggestion applied successfully",
      });
    }

    // Handle NEW_GEET and TRANSLATION types - create new geet
    // Determine title and slug
    const title = submission.submittedTitle || "Untitled geet";
    let baseSlug = slugify(title);
    // Ensure we have a valid slug - if slugify returns empty, use fallback
    if (!baseSlug || baseSlug.trim() === "") {
      baseSlug = `geet-${submissionId.slice(0, 8)}`;
    }

    // Ensure unique slug
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.geet.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    // Create a new Geet and GeetContent
    const geet = await prisma.geet.create({
      data: {
        canonicalTitle: submission.submittedTitle ?? null,
        slug,
        status: "PUBLISHED",
        youtubeUrl: submission.submittedYoutubeUrl ?? null,
        contents: {
          create: {
            hindi: submission.submittedHindi ?? null,
            romanHindi: submission.submittedRomanHindi ?? null,
            english: submission.submittedEnglish ?? null,
            message: submission.submittedMessage ?? null,
          },
        },
        createdById: session.user.id,
      },
    });

    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        status: "ACCEPTED",
        geetId: geet.id,
        reviewedById: session.user.id,
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, geetId: geet.id, slug: geet.slug });
  } catch (error) {
    console.error("Error approving submission:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
