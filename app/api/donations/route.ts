import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { calculateServings, FoodCategory, MeasurementUnit } from "@/lib/core/servings";
import { calculateExpiryTimestamp, StorageCondition } from "@/lib/core/expiry";
import { filterEligibleReceivers, ReceiverCandidate } from "@/lib/core/eligibility";
import { calculatePriorityScore } from "@/lib/core/matching";
import { calculateSplitAllocation } from "@/lib/core/allocation";
import { sendInAppNotification } from "@/lib/services/notifications";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "DONOR" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const donorProfile = await prisma.donorProfile.findUnique({
      where: { userId: user.id },
    });
    if (!donorProfile) {
      return NextResponse.json({ error: "Donor profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      items,
      cookedAt,
      packedAt,
      storageCondition,
      pickupAddress,
      pickupLatitude,
      pickupLongitude,
      pickupWindowStart,
      pickupWindowEnd,
      deliveryPreference,
      photoUrl,
    } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "At least one food item is required" }, { status: 400 });
    }

    // 1. Servings calculation
    const servingsResult = calculateServings(items);

    // 2. Expiry calculation
    const prepDate = new Date(cookedAt);
    const expiresAt = calculateExpiryTimestamp(
      prepDate,
      (storageCondition as StorageCondition) || "ROOM_TEMPERATURE"
    );

    // 3. Create donation and items in transaction
    const donation = await prisma.$transaction(async (tx) => {
      const d = await tx.donation.create({
        data: {
          donorId: donorProfile.id,
          status: "PENDING_MATCH",
          cookedAt: prepDate,
          packedAt: new Date(packedAt),
          storageCondition: storageCondition || "ROOM_TEMPERATURE",
          packagingAvailable: true,
          pickupAddress: pickupAddress || donorProfile.address,
          pickupLatitude: pickupLatitude || donorProfile.latitude,
          pickupLongitude: pickupLongitude || donorProfile.longitude,
          pickupWindowStart: new Date(pickupWindowStart),
          pickupWindowEnd: new Date(pickupWindowEnd),
          expiresAt,
          deliveryPreference: deliveryPreference || "VOLUNTEER",
          photoUrl: photoUrl || null,
          totalServingsEstimated: servingsResult.totalMeals,
          totalWeightKg: servingsResult.totalWeightKg,
          safetyChecklistConfirmed: true,
        },
      });

      for (const item of items) {
        await tx.donationItem.create({
          data: {
            donationId: d.id,
            foodName: item.foodName,
            category: item.category,
            quantity: Number(item.quantity),
            unit: item.unit,
            dietaryType: item.dietaryType || "VEGETARIAN",
            approxKgPerContainer: item.approxKgPerContainer ? Number(item.approxKgPerContainer) : null,
            servingsEstimated: Math.round(servingsResult.totalMeals / items.length),
            weightKg: Math.round((servingsResult.totalWeightKg / items.length) * 10) / 10,
          },
        });
      }

      return d;
    });

    // 4. Run Intelligent Matching Algorithm
    // Fetch all active verified receivers
    const receivers = await prisma.receiverProfile.findMany({
      where: {
        verificationStatus: "VERIFIED",
        status: "ACCEPTING",
      },
      include: {
        allocations: {
          where: {
            createdAt: {
              gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // last 7 days
            },
          },
        },
      },
    });

    const candidates: ReceiverCandidate[] = receivers.map((r) => {
      // Calculate days since last donation
      let daysSince = 7;
      if (r.allocations.length > 0) {
        const last = r.allocations.sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        )[0];
        const diffMs = Date.now() - last.createdAt.getTime();
        daysSince = Math.floor(diffMs / (24 * 3600 * 1000));
      }

      return {
        id: r.id,
        name: r.organizationName,
        organizationType: r.organizationType,
        verificationStatus: r.verificationStatus as any,
        status: r.status as any,
        headcount: r.headcount,
        currentReceivedTodayMeals: 0,
        storageCapacityKg: r.storageCapacityKg,
        acceptingHoursStart: r.acceptingHoursStart,
        acceptingHoursEnd: r.acceptingHoursEnd,
        canAcceptAtNight: r.canAcceptAtNight,
        dietaryConstraint: r.dietaryConstraint as any,
        latitude: r.latitude,
        longitude: r.longitude,
        adultsCount: r.adultsCount,
        childrenCount: r.childrenCount,
        elderlyCount: r.elderlyCount,
        reliabilityScore: r.reliabilityScore,
        daysSinceLastDonation: daysSince,
      };
    });

    // Filter Step 1: Eligibility
    const { eligible } = filterEligibleReceivers(
      candidates,
      {
        id: donation.id,
        donorLatitude: donation.pickupLatitude,
        donorLongitude: donation.pickupLongitude,
        dietaryType: items[0]?.dietaryType || "VEGETARIAN",
        expiresAt: donation.expiresAt,
        totalWeightKg: donation.totalWeightKg,
        totalMeals: donation.totalServingsEstimated,
      },
      new Date()
    );

    // Step 2: Priority Scoring
    const scored = eligible.map((e) => {
      const candidate = candidates.find((c) => c.id === e.receiverId)!;
      const scoredReceiver = calculatePriorityScore({
        ...candidate,
        distanceKm: e.distanceKm,
      });
      return {
        ...scoredReceiver,
        remainingCapacityMeals: e.remainingCapacityMeals,
      };
    });

    // Step 3: Split Allocation
    const splitResult = calculateSplitAllocation(
      donation.totalServingsEstimated,
      scored,
      { minMealsPerReceiver: 10, maxReceiversPerDonation: 4 }
    );

    // Step 4: Persist Allocations & Offers
    if (splitResult.allocations.length > 0) {
      await prisma.$transaction(async (tx) => {
        for (const alloc of splitResult.allocations) {
          const createdAlloc = await tx.allocation.create({
            data: {
              donationId: donation.id,
              receiverId: alloc.receiverId,
              allocatedMeals: alloc.allocatedMeals,
              priorityScore: alloc.priorityScore,
              scoreBreakdownJson: JSON.stringify(alloc.scoreBreakdown),
              explanationJson: JSON.stringify(alloc.explanation),
              status: "OFFERED",
            },
          });

          // 10-minute offer window
          const offerExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
          await tx.offer.create({
            data: {
              allocationId: createdAlloc.id,
              receiverId: alloc.receiverId,
              status: "PENDING",
              expiresAt: offerExpiresAt,
            },
          });

          // Send notification to receiver user
          const recProfile = receivers.find((r) => r.id === alloc.receiverId);
          if (recProfile) {
            await tx.notification.create({
              data: {
                userId: recProfile.userId,
                title: "New Surplus Food Offer!",
                message: `${alloc.allocatedMeals} meals offered from ${donorProfile.organizationName}. You have 10 minutes to accept.`,
                type: "OFFER",
                linkUrl: "/receiver/offers",
              },
            });
          }
        }

        await tx.donation.update({
          where: { id: donation.id },
          data: { status: "MATCHED" },
        });
      });
    }

    return NextResponse.json({
      success: true,
      donationId: donation.id,
      servings: servingsResult,
      allocationsCount: splitResult.allocations.length,
    });
  } catch (err: any) {
    console.error("Failed to create donation:", err);
    return NextResponse.json(
      { error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
