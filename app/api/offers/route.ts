import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "RECEIVER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const receiverProfile = await prisma.receiverProfile.findUnique({
      where: { userId: user.id },
    });

    if (!receiverProfile && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Receiver profile not found" }, { status: 404 });
    }

    const whereClause: any = {
      status: "PENDING",
      expiresAt: {
        gt: new Date(),
      },
    };

    if (receiverProfile) {
      whereClause.receiverId = receiverProfile.id;
    }

    const offers = await prisma.offer.findMany({
      where: whereClause,
      include: {
        allocation: {
          include: {
            donation: {
              include: {
                donor: true,
                items: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ offers });
  } catch (err: any) {
    console.error("Failed to fetch offers:", err);
    return NextResponse.json(
      { error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
