import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        role: true,
        adminApplicationStatus: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Check if user is already an admin
    if (user.role === "ADMIN") {
      return NextResponse.json(
        { error: "You are already an administrator" },
        { status: 400 }
      );
    }

    // Check if there's already a pending application
    if (user.adminApplicationStatus === "PENDING") {
      return NextResponse.json(
        { error: "You already have a pending admin application" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { message } = body;

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Application message is required" },
        { status: 400 }
      );
    }

    // Submit the application
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        adminApplicationStatus: "PENDING",
        adminApplicationMessage: message.trim(),
        adminApplicationDate: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Admin application submitted successfully",
    });
  } catch (error) {
    console.error("Error submitting admin application:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
