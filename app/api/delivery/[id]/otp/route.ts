import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const deliveryId = params.id;
    const body = await req.json();
    const { step, otp } = body; // step: "PICKUP" or "DROPOFF"

    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        donation: true,
        receiver: true,
        rider: true,
      },
    });

    if (!delivery) {
      return NextResponse.json({ error: "Delivery not found" }, { status: 404 });
    }

    if (step === "PICKUP") {
      if (delivery.pickupOtpAttempts >= 5) {
        return NextResponse.json(
          { error: "Too many failed attempts. Contact admin support." },
          { status: 429 }
        );
      }

      if (delivery.pickupOtp !== otp?.trim()) {
        await prisma.delivery.update({
          where: { id: deliveryId },
          data: { pickupOtpAttempts: { increment: 1 } },
        });
        return NextResponse.json(
          { error: "Invalid Pickup OTP. Please ask the donor for the 4-digit code." },
          { status: 400 }
        );
      }

      // Valid pickup OTP!
      const updated = await prisma.delivery.update({
        where: { id: deliveryId },
        data: {
          status: "PICKED_UP",
          pickedUpAt: new Date(),
        },
      });

      return NextResponse.json({ success: true, status: "PICKED_UP" });
    } else if (step === "DROPOFF") {
      if (delivery.dropoffOtpAttempts >= 5) {
        return NextResponse.json(
          { error: "Too many failed attempts. Contact admin support." },
          { status: 429 }
        );
      }

      if (delivery.dropoffOtp !== otp?.trim()) {
        await prisma.delivery.update({
          where: { id: deliveryId },
          data: { dropoffOtpAttempts: { increment: 1 } },
        });
        return NextResponse.json(
          { error: "Invalid Drop-off OTP. Please ask the receiver shelter for their code." },
          { status: 400 }
        );
      }

      // Valid drop-off OTP!
      const updated = await prisma.$transaction(async (tx) => {
        const d = await tx.delivery.update({
          where: { id: deliveryId },
          data: {
            status: "DELIVERED",
            deliveredAt: new Date(),
          },
        });

        // Update donation status
        await tx.donation.update({
          where: { id: delivery.donationId },
          data: { status: "COMPLETED" },
        });

        // Reward points to rider
        if (delivery.riderId) {
          await tx.riderProfile.update({
            where: { id: delivery.riderId },
            data: {
              points: { increment: 50 },
            },
          });
        }

        return d;
      });

      return NextResponse.json({ success: true, status: "DELIVERED" });
    }

    return NextResponse.json({ error: "Invalid step" }, { status: 400 });
  } catch (err: any) {
    console.error("OTP verification error:", err);
    return NextResponse.json({ error: err?.message || "Internal error" }, { status: 500 });
  }
}
