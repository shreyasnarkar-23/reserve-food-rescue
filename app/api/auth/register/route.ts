import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { role, email, password, name, phone, autoVerify } = body;

    if (!role || !email || !password || !name) {
      return NextResponse.json(
        { error: "Missing required core registration fields" },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    // Validate registrationDocKey if provided for RECEIVER
    let cleanDocKey: string | null = null;
    const rawDocKey = body.registrationDocKey || body.registrationDocUrl;
    if (rawDocKey) {
      if (typeof rawDocKey !== "string") {
        return NextResponse.json(
          { error: "Invalid registration document reference format" },
          { status: 400 }
        );
      }

      const trimmedKey = rawDocKey.trim();

      // Reject path traversal, arbitrary URLs or schemes, script injection
      if (
        trimmedKey.includes("..") ||
        trimmedKey.startsWith("http://") ||
        trimmedKey.startsWith("https://") ||
        trimmedKey.startsWith("data:") ||
        trimmedKey.startsWith("//") ||
        trimmedKey.includes("://") ||
        !/^[a-zA-Z0-9_\-\.\/]+$/.test(trimmedKey) ||
        trimmedKey.length > 255
      ) {
        return NextResponse.json(
          { error: "Invalid registration document storage key. Arbitrary external URLs are not permitted." },
          { status: 400 }
        );
      }

      cleanDocKey = trimmedKey;
    }

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const initialVerificationStatus = autoVerify ? "VERIFIED" : "PENDING";

    // Create User and associated Profile in transaction
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: cleanEmail,
          passwordHash,
          name,
          phone: phone || null,
          role,
        },
      });

      if (role === "DONOR") {
        await tx.donorProfile.create({
          data: {
            userId: user.id,
            organizationName: body.organizationName || name,
            organizationType: body.organizationType || "Restaurant",
            contactPerson: body.contactPerson || name,
            email: cleanEmail,
            phone: phone || "9876543210",
            address: body.address || "Bengaluru Central",
            latitude: Number(body.latitude) || 12.9754,
            longitude: Number(body.longitude) || 77.6066,
            fssaiLicense: body.fssaiLicense || null,
            csrContactEmail: body.csrContactEmail || null,
            isVerified: true,
          },
        });
      } else if (role === "RECEIVER") {
        await tx.receiverProfile.create({
          data: {
            userId: user.id,
            organizationName: body.organizationName || name,
            organizationType: body.organizationType || "Shelter",
            contactPerson: body.contactPerson || name,
            address: body.address || "Bengaluru",
            latitude: Number(body.latitude) || 12.9352,
            longitude: Number(body.longitude) || 77.6245,
            headcount: Number(body.headcount) || 40,
            adultsCount: Number(body.adultsCount) || 20,
            childrenCount: Number(body.childrenCount) || 15,
            elderlyCount: Number(body.elderlyCount) || 5,
            dietaryConstraint: body.dietaryConstraint || "VEGETARIAN",
            storageCapacityKg: Number(body.storageCapacityKg) || 50.0,
            acceptingHoursStart: body.acceptingHoursStart || "08:00",
            acceptingHoursEnd: body.acceptingHoursEnd || "21:00",
            canAcceptAtNight: Boolean(body.canAcceptAtNight),
            hasOwnVehicle: Boolean(body.hasOwnVehicle),
            registrationDocUrl: cleanDocKey,
            status: "ACCEPTING",
            verificationStatus: initialVerificationStatus,
            reliabilityScore: 0.95,
          },
        });
      } else if (role === "DELIVERY_PARTNER") {
        await tx.riderProfile.create({
          data: {
            userId: user.id,
            name,
            phone: phone || "9876543210",
            partnerType: body.partnerType || "VOLUNTEER",
            vehicleType: body.vehicleType || "BIKE",
            maxCapacityKg: Number(body.maxCapacityKg) || 20.0,
            serviceRadiusKm: Number(body.serviceRadiusKm) || 15.0,
            isAvailable: true,
            currentLatitude: Number(body.latitude) || 12.9716,
            currentLongitude: Number(body.longitude) || 77.5946,
            verificationStatus: initialVerificationStatus,
          },
        });
      }

      // Record in Audit Log
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorRole: user.role,
          action: "USER_REGISTERED",
          entityType: "User",
          entityId: user.id,
          detailsJson: JSON.stringify({
            role: user.role,
            email: cleanEmail,
            verificationStatus: initialVerificationStatus,
          }),
        },
      });

      return user;
    });

    return NextResponse.json(
      {
        success: true,
        userId: newUser.id,
        role: newUser.role,
        verificationStatus: initialVerificationStatus,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Registration failed:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to complete registration" },
      { status: 500 }
    );
  }
}
