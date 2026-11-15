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

    const deliveryId = params.id;
    const body = await req.json();
    const {
      actualMealsServed,
      foodQualityRating,
      spoiledFoodIssue,
      shortQuantityIssue,
      lateDeliveryIssue,
      comments,
    } = body;

    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        donation: {
          include: {
            donor: true,
          },
        },
        rider: true,
      },
    });

    if (!delivery) {
      return NextResponse.json({ error: "Delivery not found" }, { status: 404 });
    }

    // Upsert feedback
    const feedback = await prisma.feedback.upsert({
      where: { deliveryId },
      create: {
        deliveryId,
        actualMealsServed: Number(actualMealsServed) || delivery.donation.totalServingsEstimated,
        foodQualityRating: Number(foodQualityRating) || 5,
        spoiledFoodIssue: Boolean(spoiledFoodIssue),
        shortQuantityIssue: Boolean(shortQuantityIssue),
        lateDeliveryIssue: Boolean(lateDeliveryIssue),
        comments: comments || null,
      },
      update: {
        actualMealsServed: Number(actualMealsServed),
        foodQualityRating: Number(foodQualityRating),
        spoiledFoodIssue: Boolean(spoiledFoodIssue),
        shortQuantityIssue: Boolean(shortQuantityIssue),
        lateDeliveryIssue: Boolean(lateDeliveryIssue),
        comments: comments || null,
      },
    });

    // Update Rider points if quality was 5
    if (delivery.riderId && Number(foodQualityRating) >= 4) {
      await prisma.riderProfile.update({
        where: { id: delivery.riderId },
        data: {
          points: { increment: 25 },
        },
      });
    }

    return NextResponse.json({ success: true, feedback });
  } catch (err: any) {
    console.error("Feedback submission error:", err);
    return NextResponse.json({ error: err?.message || "Internal error" }, { status: 500 });
  }
}
