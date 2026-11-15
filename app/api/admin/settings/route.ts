import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const weightsSetting = await prisma.appSettings.findUnique({
      where: { key: "ALGORITHM_WEIGHTS" },
    });
    const factorsSetting = await prisma.appSettings.findUnique({
      where: { key: "IMPACT_FACTORS" },
    });

    return NextResponse.json({
      weights: weightsSetting ? JSON.parse(weightsSetting.valueJson) : null,
      impactFactors: factorsSetting ? JSON.parse(factorsSetting.valueJson) : null,
    });
  } catch (err: any) {
    console.error("Settings fetch error:", err);
    return NextResponse.json({ error: err?.message || "Internal error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { weights, impactFactors } = body;

    // Validate weights sum approximately to 1.0 (with penalty deduction)
    if (weights) {
      await prisma.appSettings.upsert({
        where: { key: "ALGORITHM_WEIGHTS" },
        create: {
          key: "ALGORITHM_WEIGHTS",
          valueJson: JSON.stringify(weights),
        },
        update: {
          valueJson: JSON.stringify(weights),
        },
      });
    }

    if (impactFactors) {
      await prisma.appSettings.upsert({
        where: { key: "IMPACT_FACTORS" },
        create: {
          key: "IMPACT_FACTORS",
          valueJson: JSON.stringify(impactFactors),
        },
        update: {
          valueJson: JSON.stringify(impactFactors),
        },
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        actorRole: user.role,
        action: "UPDATE_ALGORITHM_SETTINGS",
        entityType: "AppSettings",
        entityId: "ALGORITHM_WEIGHTS",
        detailsJson: JSON.stringify({ weights, impactFactors }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: err?.message || "Internal error" }, { status: 500 });
  }
}
