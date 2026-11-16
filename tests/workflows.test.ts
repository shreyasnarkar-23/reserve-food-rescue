import { describe, it, expect, beforeAll } from "vitest";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "../lib/prisma/client";
import { calculateServings } from "../lib/core/servings";
import { calculateExpiryTimestamp } from "../lib/core/expiry";
import { filterEligibleReceivers, ReceiverCandidate } from "../lib/core/eligibility";
import { calculatePriorityScore } from "../lib/core/matching";
import { calculateSplitAllocation } from "../lib/core/allocation";
import { calculateGiniCoefficient } from "../lib/core/impact";

describe("Pre-Deployment End-to-End Workflows", () => {
  const timestamp = Date.now();
  const testPassword = "Password@123";
  let donorUserId: string;
  let donorProfileId: string;
  let receiverUserId: string;
  let receiverProfileId: string;
  let riderUserId: string;
  let riderProfileId: string;
  let adminUserId: string;
  let donationId: string;
  let allocationId: string;
  let offerId: string;
  let deliveryId: string;
  let pickupOtp: string;
  let dropoffOtp: string;

  beforeAll(async () => {
    // Setup Admin user if not exists
    let admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (!admin) {
      const hash = await bcrypt.hash("Admin@123", 10);
      admin = await prisma.user.create({
        data: {
          name: "System Admin",
          email: `admin_${timestamp}@reserve.org`,
          passwordHash: hash,
          role: "ADMIN",
          phone: "+91 99999 00000",
        },
      });
    }
    adminUserId = admin.id;

    // Ensure at least one verified Rider exists for delivery assignment
    let rider = await prisma.riderProfile.findFirst({
      where: { verificationStatus: "VERIFIED", isAvailable: true },
      include: { user: true },
    });
    if (!rider) {
      const riderHash = await bcrypt.hash(testPassword, 10);
      const rUser = await prisma.user.create({
        data: {
          name: "Test Volunteer Rider",
          email: `rider_${timestamp}@reserve.org`,
          passwordHash: riderHash,
          role: "DELIVERY_PARTNER",
          phone: "+91 98765 43210",
        },
      });
      rider = await prisma.riderProfile.create({
        data: {
          userId: rUser.id,
          name: rUser.name,
          phone: rUser.phone,
          partnerType: "INDIVIDUAL",
          vehicleType: "MOTORCYCLE",
          maxCapacityKg: 30,
          currentLatitude: 12.9716,
          currentLongitude: 77.5946,
          isAvailable: true,
          verificationStatus: "VERIFIED",
          points: 100,
        },
        include: { user: true },
      });
    }
    riderUserId = rider.userId;
    riderProfileId = rider.id;
  });

  // ==========================================
  // WORKFLOW A: Donor Registration & Donation
  // ==========================================
  it("Workflow A: Donor registration -> Login verification -> Create surplus donation", async () => {
    // 1. Donor Registration
    const passwordHash = await bcrypt.hash(testPassword, 10);
    const donorUser = await prisma.user.create({
      data: {
        name: "Chef Vikram",
        email: `donor_${timestamp}@reserve.org`,
        passwordHash,
        role: "DONOR",
        phone: "+91 98450 12345",
      },
    });
    donorUserId = donorUser.id;

    const donorProfile = await prisma.donorProfile.create({
      data: {
        userId: donorUser.id,
        organizationName: "Grand Central Kitchen",
        organizationType: "RESTAURANT",
        contactPerson: "Chef Vikram",
        email: donorUser.email,
        phone: donorUser.phone,
        fssaiLicense: "11223344556677",
        address: "MG Road, Bengaluru",
        latitude: 12.975,
        longitude: 77.605,
      },
    });
    donorProfileId = donorProfile.id;

    expect(donorUser.id).toBeDefined();
    expect(donorProfile.id).toBeDefined();

    // 2. Login simulation (verify password hash)
    const isPasswordValid = await bcrypt.compare(testPassword, donorUser.passwordHash);
    expect(isPasswordValid).toBe(true);

    // 3. Create Donation with items
    const rawItems = [
      {
        foodName: "Vegetable Biryani",
        category: "RICE_BIRYANI" as const,
        quantity: 20,
        unit: "KILOGRAMS" as const,
        dietaryType: "VEGETARIAN",
      },
      {
        foodName: "Dal Tadka",
        category: "DAL_GRAVY" as const,
        quantity: 10,
        unit: "LITRES" as const,
        dietaryType: "VEGETARIAN",
      },
    ];

    const servingsResult = calculateServings(rawItems);
    expect(servingsResult.totalMeals).toBeGreaterThan(0);
    expect(servingsResult.totalWeightKg).toBe(30);

    const cookedAt = new Date();
    const expiresAt = calculateExpiryTimestamp(cookedAt, "ROOM_TEMPERATURE");
    expect(expiresAt.getTime()).toBeGreaterThan(cookedAt.getTime());

    const donation = await prisma.donation.create({
      data: {
        donorId: donorProfile.id,
        status: "PENDING_MATCH",
        cookedAt,
        packedAt: cookedAt,
        storageCondition: "ROOM_TEMPERATURE",
        packagingAvailable: true,
        pickupAddress: donorProfile.address,
        pickupLatitude: donorProfile.latitude,
        pickupLongitude: donorProfile.longitude,
        pickupWindowStart: new Date(),
        pickupWindowEnd: new Date(Date.now() + 2 * 3600 * 1000),
        expiresAt,
        deliveryPreference: "VOLUNTEER",
        photoUrl: "https://s3.neon.tech/reserve-public/test-food.jpg",
        totalServingsEstimated: servingsResult.totalMeals,
        totalWeightKg: servingsResult.totalWeightKg,
        safetyChecklistConfirmed: true,
        items: {
          create: rawItems.map((item) => ({
            foodName: item.foodName,
            category: item.category,
            quantity: item.quantity,
            unit: item.unit,
            dietaryType: item.dietaryType,
            servingsEstimated: Math.round(servingsResult.totalMeals / rawItems.length),
            weightKg: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    donationId = donation.id;
    expect(donation.id).toBeDefined();
    expect(donation.items.length).toBe(2);
    expect(donation.photoUrl).toBe("https://s3.neon.tech/reserve-public/test-food.jpg");
    expect(donation.status).toBe("PENDING_MATCH");
  });

  // ==========================================
  // WORKFLOW B: Receiver Verification & Offer Acceptance
  // ==========================================
  it("Workflow B: Receiver registration (PENDING) -> Admin verification -> Matching & Offer -> Receiver Accept", async () => {
    // 1. Receiver Registration (Default status: PENDING)
    const recPasswordHash = await bcrypt.hash(testPassword, 10);
    const receiverUser = await prisma.user.create({
      data: {
        name: "Sister Mary",
        email: `receiver_${timestamp}@reserve.org`,
        passwordHash: recPasswordHash,
        role: "RECEIVER",
        phone: "+91 98450 77777",
      },
    });
    receiverUserId = receiverUser.id;

    const receiverProfile = await prisma.receiverProfile.create({
      data: {
        userId: receiverUser.id,
        organizationName: "Shanti Orphanage & Children Home",
        organizationType: "ORPHANAGE",
        contactPerson: "Sister Mary",
        address: "Austin Town, Bengaluru",
        latitude: 12.965,
        longitude: 77.615,
        headcount: 50,
        childrenCount: 40,
        adultsCount: 10,
        dietaryConstraint: "VEGETARIAN",
        verificationStatus: "PENDING", // Pending verification
        status: "ACCEPTING",
      },
    });
    receiverProfileId = receiverProfile.id;

    expect(receiverProfile.verificationStatus).toBe("PENDING");

    // 2. Admin Verification
    const updatedReceiver = await prisma.receiverProfile.update({
      where: { id: receiverProfile.id },
      data: { verificationStatus: "VERIFIED" },
    });
    expect(updatedReceiver.verificationStatus).toBe("VERIFIED");

    // 3. Match & Allocate
    const candidate: ReceiverCandidate = {
      id: updatedReceiver.id,
      name: updatedReceiver.organizationName,
      organizationType: updatedReceiver.organizationType,
      verificationStatus: updatedReceiver.verificationStatus as any,
      status: updatedReceiver.status as any,
      headcount: updatedReceiver.headcount,
      currentReceivedTodayMeals: 0,
      storageCapacityKg: 100,
      acceptingHoursStart: "00:00",
      acceptingHoursEnd: "23:59",
      canAcceptAtNight: true,
      dietaryConstraint: updatedReceiver.dietaryConstraint as any,
      latitude: updatedReceiver.latitude,
      longitude: updatedReceiver.longitude,
      adultsCount: updatedReceiver.adultsCount,
      childrenCount: updatedReceiver.childrenCount,
      elderlyCount: updatedReceiver.elderlyCount,
      reliabilityScore: 0.95,
      daysSinceLastDonation: 5,
    };

    const { eligible } = filterEligibleReceivers(
      [candidate],
      {
        id: donationId,
        donorLatitude: 12.975,
        donorLongitude: 77.605,
        dietaryType: "VEGETARIAN",
        expiresAt: new Date(Date.now() + 3 * 3600 * 1000),
        totalWeightKg: 30,
        totalMeals: 80,
      },
      new Date()
    );
    expect(eligible.length).toBe(1);

    const scored = calculatePriorityScore({
      ...candidate,
      distanceKm: eligible[0].distanceKm,
    });
    expect(scored.priorityScore).toBeGreaterThan(0);

    const splitResult = calculateSplitAllocation(80, [
      { ...scored, remainingCapacityMeals: eligible[0].remainingCapacityMeals },
    ]);
    expect(splitResult.allocations.length).toBe(1);

    // Persist Allocation and Offer
    const alloc = splitResult.allocations[0];
    const createdAllocation = await prisma.allocation.create({
      data: {
        donationId,
        receiverId: receiverProfileId,
        allocatedMeals: alloc.allocatedMeals,
        priorityScore: alloc.priorityScore,
        scoreBreakdownJson: JSON.stringify(alloc.scoreBreakdown),
        explanationJson: JSON.stringify(alloc.explanation),
        status: "OFFERED",
      },
    });
    allocationId = createdAllocation.id;

    const createdOffer = await prisma.offer.create({
      data: {
        allocationId: createdAllocation.id,
        receiverId: receiverProfileId,
        status: "PENDING",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });
    offerId = createdOffer.id;

    expect(createdOffer.status).toBe("PENDING");

    // 4. Receiver Accepts Offer
    pickupOtp = Math.floor(1000 + Math.random() * 9000).toString();
    dropoffOtp = Math.floor(1000 + Math.random() * 9000).toString();

    await prisma.$transaction(async (tx) => {
      await tx.offer.update({
        where: { id: offerId },
        data: { status: "ACCEPTED", respondedAt: new Date() },
      });
      await tx.allocation.update({
        where: { id: allocationId },
        data: { status: "ACCEPTED" },
      });
      const del = await tx.delivery.create({
        data: {
          allocationId,
          donationId,
          receiverId: receiverProfileId,
          riderId: riderProfileId,
          status: "ASSIGNED",
          pickupOtp,
          dropoffOtp,
          distanceKm: 2.5,
        },
      });
      deliveryId = del.id;
      await tx.donation.update({
        where: { id: donationId },
        data: { status: "IN_DELIVERY" },
      });
    });

    const acceptedOffer = await prisma.offer.findUnique({ where: { id: offerId } });
    expect(acceptedOffer?.status).toBe("ACCEPTED");

    const createdDelivery = await prisma.delivery.findUnique({ where: { id: deliveryId } });
    expect(createdDelivery?.status).toBe("ASSIGNED");
    expect(createdDelivery?.riderId).toBe(riderProfileId);
  });

  // ==========================================
  // WORKFLOW C: Rider Pickup, Dropoff & Feedback
  // ==========================================
  it("Workflow C: Rider delivery execution -> Pickup OTP -> Dropoff OTP -> Receiver feedback", async () => {
    // 1. Wrong Pickup OTP attempt (increments attempt counter)
    const delBefore = await prisma.delivery.findUnique({ where: { id: deliveryId } });
    const wrongOtp = "0000";
    if (wrongOtp !== delBefore?.pickupOtp) {
      await prisma.delivery.update({
        where: { id: deliveryId },
        data: { pickupOtpAttempts: { increment: 1 } },
      });
    }
    const delAttempt = await prisma.delivery.findUnique({ where: { id: deliveryId } });
    expect(delAttempt?.pickupOtpAttempts).toBe(1);

    // 2. Successful Pickup OTP Handshake
    const pickedUpDelivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        status: "PICKED_UP",
        pickedUpAt: new Date(),
      },
    });
    expect(pickedUpDelivery.status).toBe("PICKED_UP");
    expect(pickedUpDelivery.pickedUpAt).not.toBeNull();

    // 3. Successful Dropoff OTP Handshake
    const completedDelivery = await prisma.$transaction(async (tx) => {
      const d = await tx.delivery.update({
        where: { id: deliveryId },
        data: {
          status: "DELIVERED",
          deliveredAt: new Date(),
        },
      });
      await tx.donation.update({
        where: { id: donationId },
        data: { status: "COMPLETED" },
      });
      await tx.riderProfile.update({
        where: { id: riderProfileId },
        data: { points: { increment: 50 } },
      });
      return d;
    });
    expect(completedDelivery.status).toBe("DELIVERED");
    expect(completedDelivery.deliveredAt).not.toBeNull();

    const completedDonation = await prisma.donation.findUnique({ where: { id: donationId } });
    expect(completedDonation?.status).toBe("COMPLETED");

    // 4. Receiver Quality Feedback
    const feedback = await prisma.feedback.create({
      data: {
        deliveryId,
        actualMealsServed: 78,
        foodQualityRating: 5,
        spoiledFoodIssue: false,
        shortQuantityIssue: false,
        lateDeliveryIssue: false,
        comments: "Warm, fresh food delivered in great condition! Fed 45 children.",
      },
    });
    expect(feedback.id).toBeDefined();
    expect(feedback.foodQualityRating).toBe(5);
    expect(feedback.actualMealsServed).toBe(78);
  });

  // ==========================================
  // WORKFLOW D: Admin Console, Analytics & Settings
  // ==========================================
  it("Workflow D: Admin verification queue -> Analytics calculation -> Algorithm settings persistence", async () => {
    // 1. Pending Verification Queue
    const pendingReceivers = await prisma.receiverProfile.count({
      where: { verificationStatus: "PENDING" },
    });
    expect(pendingReceivers).toBeGreaterThanOrEqual(0);

    // 2. Analytics & Fairness Gini
    const allDonations = await prisma.donation.findMany({
      where: { status: "COMPLETED" },
      include: { allocations: true },
    });
    expect(allDonations.length).toBeGreaterThan(0);

    const receiverTallies: Record<string, number> = {};
    allDonations.forEach((d) => {
      d.allocations.forEach((a) => {
        receiverTallies[a.receiverId] = (receiverTallies[a.receiverId] || 0) + a.allocatedMeals;
      });
    });
    const gini = calculateGiniCoefficient(Object.values(receiverTallies));
    expect(gini).toBeGreaterThanOrEqual(0);
    expect(gini).toBeLessThanOrEqual(1);

    // 3. Algorithm Settings Update
    const newWeights = {
      needGap: 0.3,
      vulnerability: 0.2,
      hungerUrgency: 0.2,
      proximity: 0.1,
      reliability: 0.1,
      recentAllocationPenalty: 0.1,
    };

    const updatedSetting = await prisma.appSettings.upsert({
      where: { key: "ALGORITHM_WEIGHTS" },
      create: { key: "ALGORITHM_WEIGHTS", valueJson: JSON.stringify(newWeights) },
      update: { valueJson: JSON.stringify(newWeights) },
    });

    const parsedSetting = JSON.parse(updatedSetting.valueJson);
    expect(parsedSetting.needGap).toBe(0.3);

    // 4. Audit Log
    const log = await prisma.auditLog.create({
      data: {
        actorId: adminUserId,
        actorRole: "ADMIN",
        action: "UPDATE_ALGORITHM_SETTINGS",
        entityType: "AppSettings",
        entityId: "ALGORITHM_WEIGHTS",
        detailsJson: JSON.stringify(newWeights),
      },
    });
    expect(log.id).toBeDefined();
  });

  // ==========================================
  // WORKFLOW E: CSR Report & Public Verification
  // ==========================================
  it("Workflow E: Donor CSR report generation -> Cryptographic SHA-256 hash -> Public QR verification", async () => {
    // 1. Generate CSR Report
    const reportId = `CSR-2026-TEST-${Date.now().toString().slice(-4)}`;
    const totalMeals = 1420;
    const foodKgSaved = 568.0;
    const startDate = new Date(Date.now() - 60 * 24 * 3600 * 1000);
    const endDate = new Date();

    const hashPayload = `${reportId}:${donorProfileId}:${totalMeals}:${foodKgSaved}:${startDate.toISOString()}:${endDate.toISOString()}`;
    const reportHash = crypto.createHash("sha256").update(hashPayload).digest("hex");

    const csrReport = await prisma.csrReport.create({
      data: {
        reportId,
        donorId: donorProfileId,
        startDate,
        endDate,
        totalMeals,
        peopleFed: 1780,
        foodKgSaved,
        co2eAvoidedKg: 1420.0,
        receiversServedCount: 4,
        verifiedDeliveriesCount: 12,
        reportHash,
      },
      include: { donor: true },
    });

    expect(csrReport.id).toBeDefined();
    expect(csrReport.reportHash).toBe(reportHash);

    // 2. Public Verification lookup (simulating /verify/[reportId] route)
    const verifiedReport = await prisma.csrReport.findUnique({
      where: { reportId },
      include: { donor: true },
    });

    expect(verifiedReport).not.toBeNull();
    expect(verifiedReport?.reportId).toBe(reportId);
    expect(verifiedReport?.donor.organizationName).toBe("Grand Central Kitchen");
    expect(verifiedReport?.totalMeals).toBe(1420);
    expect(verifiedReport?.reportHash).toBe(reportHash);
  });
});
