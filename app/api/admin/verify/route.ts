import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const receivers = await prisma.receiverProfile.findMany({
      where: { verificationStatus: "PENDING" },
      include: { user: true },
    });

    const riders = await prisma.riderProfile.findMany({
      where: { verificationStatus: "PENDING" },
      include: { user: true },
    });

    const items = [
      ...receivers.map((r) => {
        const docUrl = r.registrationDocUrl
          ? `/api/documents/${encodeURIComponent(r.registrationDocUrl)}`
          : undefined;

        return {
          id: r.id,
          name: r.organizationName,
          type: r.organizationType,
          contact: `${r.user.name} (${r.user.phone})`,
          address: r.address,
          headcount: r.headcount,
          diet: r.dietaryConstraint,
          docKey: r.registrationDocUrl || undefined,
          docUrl,
          hasDoc: Boolean(r.registrationDocUrl),
          entityType: "RECEIVER" as const,
        };
      }),
      ...riders.map((r) => ({
        id: r.id,
        name: r.user.name,
        type: "Volunteer Rider",
        contact: r.user.phone,
        address: "Bengaluru Area",
        docKey: undefined,
        docUrl: undefined,
        hasDoc: false,
        entityType: "RIDER" as const,
      })),
    ];

    return NextResponse.json({ items });
  } catch (err: any) {
    console.error("Fetch verifications error:", err);
    return NextResponse.json({ error: err?.message || "Internal error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { entityId, entityType, action, rejectionReason } = await req.json();

    if (!entityId || !entityType || !action) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    const newStatus = action === "APPROVE" ? "VERIFIED" : "REJECTED";

    await prisma.$transaction(async (tx) => {
      if (entityType === "RECEIVER") {
        await tx.receiverProfile.update({
          where: { id: entityId },
          data: {
            verificationStatus: newStatus,
            rejectionReason: action === "REJECT" ? rejectionReason || "Document mismatch" : null,
          },
        });
      } else if (entityType === "RIDER") {
        await tx.riderProfile.update({
          where: { id: entityId },
          data: {
            verificationStatus: newStatus,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorRole: user.role,
          action: `${action}_${entityType}`,
          entityType,
          entityId,
          detailsJson: JSON.stringify({ action, rejectionReason }),
        },
      });
    });

    return NextResponse.json({ success: true, status: newStatus });
  } catch (err: any) {
    console.error("Verification error:", err);
    return NextResponse.json({ error: err?.message || "Internal error" }, { status: 500 });
  }
}
