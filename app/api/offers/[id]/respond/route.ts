import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "RECEIVER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action, declineReason } = await req.json();
    const offerId = params.id;

    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: {
        allocation: {
          include: {
            donation: true,
          },
        },
        receiver: true,
      },
    });

    if (!offer) {
      return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    }

    if (offer.status !== "PENDING") {
      return NextResponse.json(
        { error: `Offer is already ${offer.status}` },
        { status: 400 }
      );
    }

    if (new Date(offer.expiresAt).getTime() < Date.now()) {
      await prisma.offer.update({
        where: { id: offerId },
        data: { status: "EXPIRED" },
      });
      return NextResponse.json({ error: "Offer has expired" }, { status: 410 });
    }

    if (action === "ACCEPT") {
      // Find nearest available verified rider
      const availableRider = await prisma.riderProfile.findFirst({
        where: {
          isAvailable: true,
          verificationStatus: "VERIFIED",
        },
        orderBy: { points: "desc" },
      });

      // Generate random 4-digit OTPs
      const pickupOtp = Math.floor(1000 + Math.random() * 9000).toString();
      const dropoffOtp = Math.floor(1000 + Math.random() * 9000).toString();

      await prisma.$transaction(async (tx) => {
        // 1. Update offer
        await tx.offer.update({
          where: { id: offerId },
          data: {
            status: "ACCEPTED",
            respondedAt: new Date(),
          },
        });

        // 2. Update allocation
        await tx.allocation.update({
          where: { id: offer.allocationId },
          data: { status: "ACCEPTED" },
        });

        // 3. Create delivery
        await tx.delivery.create({
          data: {
            allocationId: offer.allocationId,
            donationId: offer.allocation.donationId,
            receiverId: offer.receiverId,
            riderId: availableRider ? availableRider.id : null,
            status: "ASSIGNED",
            pickupOtp,
            dropoffOtp,
            distanceKm: 4.0, // default transit estimation
          },
        });

        // 4. Update donation status
        await tx.donation.update({
          where: { id: offer.allocation.donationId },
          data: { status: "IN_DELIVERY" },
        });

        // 5. Notify Donor & Rider
        await tx.notification.create({
          data: {
            userId: offer.allocation.donation.donorId,
            title: "Offer Accepted by Shelter!",
            message: `${offer.receiver.organizationName} accepted your donation allocation. Rider assigned for pickup.`,
            type: "DELIVERY",
            linkUrl: `/donor/donations/${offer.allocation.donationId}`,
          },
        });

        if (availableRider) {
          await tx.notification.create({
            data: {
              userId: availableRider.userId,
              title: "New Delivery Assigned!",
              message: `You have been assigned to rescue food from ${offer.allocation.donation.pickupAddress}.`,
              type: "DELIVERY",
              linkUrl: "/rider",
            },
          });
        }
      });

      return NextResponse.json({ success: true, status: "ACCEPTED" });
    } else if (action === "DECLINE") {
      await prisma.$transaction(async (tx) => {
        await tx.offer.update({
          where: { id: offerId },
          data: {
            status: "DECLINED",
            declineReason: declineReason || "Declined by receiver",
            respondedAt: new Date(),
          },
        });

        await tx.allocation.update({
          where: { id: offer.allocationId },
          data: { status: "DECLINED" },
        });

        // Trigger fallback re-assignment logic if needed
      });

      return NextResponse.json({ success: true, status: "DECLINED" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    console.error("Offer respond error:", err);
    return NextResponse.json({ error: err?.message || "Internal error" }, { status: 500 });
  }
}
