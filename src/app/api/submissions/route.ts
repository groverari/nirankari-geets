import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      type = "NEW_GEET",
      geetId,
      submittedTitle,
      submittedHindi,
      submittedRomanHindi,
      submittedEnglish,
      submittedMessage,
      submittedYoutubeUrl,
      notes,
    } = body ?? {};

    // Validate submission type
    if (!["NEW_GEET", "TRANSLATION", "EDIT_SUGGESTION"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid submission type" },
        { status: 400 }
      );
    }

    // For edit suggestions, geetId is required
    if (type === "EDIT_SUGGESTION" && !geetId) {
      return NextResponse.json(
        { error: "Geet ID is required for edit suggestions" },
        { status: 400 }
      );
    }

    // For edit suggestions, require at least one field or notes
    if (type === "EDIT_SUGGESTION") {
      const hasContent =
        submittedTitle ||
        submittedHindi ||
        submittedRomanHindi ||
        submittedEnglish ||
        submittedMessage ||
        submittedYoutubeUrl ||
        notes;
      
      if (!hasContent) {
        return NextResponse.json(
          { error: "Please provide at least one change or notes" },
          { status: 400 }
        );
      }
    } else {
      // For new geets, require at least one of title or lyrics
      if (
        !submittedTitle &&
        !submittedHindi &&
        !submittedRomanHindi &&
        !submittedEnglish
      ) {
        return NextResponse.json(
          { error: "Please provide at least one of title or lyrics." },
          { status: 400 }
        );
      }
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // For edit suggestions, verify the geet exists
    if (type === "EDIT_SUGGESTION" && geetId) {
      const geet = await prisma.geet.findUnique({
        where: { id: geetId },
      });

      if (!geet) {
        return NextResponse.json(
          { error: "Geet not found" },
          { status: 404 }
        );
      }
    }

    const submission = await prisma.submission.create({
      data: {
        submittedById: session.user.id,
        type: type as "NEW_GEET" | "TRANSLATION" | "EDIT_SUGGESTION",
        geetId: geetId || null,
        submittedTitle: submittedTitle || null,
        submittedHindi: submittedHindi || null,
        submittedRomanHindi: submittedRomanHindi || null,
        submittedEnglish: submittedEnglish || null,
        submittedMessage: submittedMessage || null,
        submittedYoutubeUrl: submittedYoutubeUrl || null,
        notes: notes || null,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      { success: true, id: submission.id },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating submission:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

