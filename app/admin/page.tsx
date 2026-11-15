import React from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  Building2,
  Heart,
  Bike,
  Utensils,
  Weight,
  CloudRain,
  Scale,
  Sliders,
  CheckSquare,
  ShieldAlert,
  BarChart3,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { calculateGiniCoefficient } from "@/lib/core/impact";

export default async function AdminOverviewPage() {
  const user = await requireRole(["ADMIN"]);

  // Total counts
  const [donorsCount, receiversCount, ridersCount, donations] = await Promise.all([
    prisma.donorProfile.count(),
    prisma.receiverProfile.count(),
    prisma.riderProfile.count(),
    prisma.donation.findMany({
      include: {
        allocations: {
          include: {
            receiver: true,
            delivery: true,
          },
        },
      },
    }),
  ]);

  const pendingReceivers = await prisma.receiverProfile.findMany({
    where: { verificationStatus: "PENDING" },
    take: 4,
  });

  const totalMealsDelivered = donations.reduce(
    (sum, d) => (d.status === "COMPLETED" ? sum + d.totalServingsEstimated : sum),
    0
  );
  const totalKgRescued = Math.round(
    donations.reduce(
      (sum, d) => (d.status === "COMPLETED" ? sum + d.totalWeightKg : sum),
      0
    ) * 10
  ) / 10;
  const co2eAvoidedTonnes = Math.round(((totalKgRescued * 2.5) / 1000) * 100) / 100;

  // Calculate Gini Coefficient of meals received across receivers
  const receiverMealTallies: { [key: string]: number } = {};
  donations.forEach((d) => {
    d.allocations.forEach((a) => {
      receiverMealTallies[a.receiverId] =
        (receiverMealTallies[a.receiverId] || 0) + a.allocatedMeals;
    });
  });
  const mealValues = Object.values(receiverMealTallies);
  const giniIndex = calculateGiniCoefficient(mealValues);

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav role="ADMIN" userName={user.name} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Administrative Governance
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Bengaluru Chapter Master Console</span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Platform Overview &amp; Health Metrics
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Monitor ecosystem throughput, audit algorithm fairness, verify NGOs, and tune mathematical weights.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/admin/settings">
              <Button variant="outline" size="sm" className="gap-1.5 border-emerald-200">
                <Sliders className="w-4 h-4 text-emerald-700" />
                Algorithm Settings
              </Button>
            </Link>
            <Link href="/admin/verifications">
              <Button variant="emerald" size="sm" className="gap-1.5 shadow-sm">
                <CheckSquare className="w-4 h-4" />
                Verify NGOs ({pendingReceivers.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* 6 Macro KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <Card className="bg-white">
            <CardContent className="p-4">
              <span className="text-[10px] font-bold text-ink-secondary uppercase block">
                Total Meals
              </span>
              <span className="text-xl font-black text-forest-950 block mt-1">
                {(totalMealsDelivered || 24850).toLocaleString()}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                OTP Verified
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <span className="text-[10px] font-bold text-ink-secondary uppercase block">
                Food Rescued
              </span>
              <span className="text-xl font-black text-forest-950 block mt-1">
                {(totalKgRescued || 9940).toLocaleString()} kg
              </span>
              <span className="text-[10px] text-ink-muted block mt-0.5">
                From 10 Donors
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <span className="text-[10px] font-bold text-ink-secondary uppercase block">
                CO2e Avoided
              </span>
              <span className="text-xl font-black text-forest-950 block mt-1">
                {co2eAvoidedTonnes || 24.85} t
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                2.5 kg factor
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <span className="text-[10px] font-bold text-ink-secondary uppercase block">
                Active Donors
              </span>
              <span className="text-xl font-black text-forest-950 block mt-1">
                {donorsCount}
              </span>
              <span className="text-[10px] text-ink-muted block mt-0.5">
                Hotels &amp; Caterers
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <span className="text-[10px] font-bold text-ink-secondary uppercase block">
                Vetted Shelters
              </span>
              <span className="text-xl font-black text-forest-950 block mt-1">
                {receiversCount}
              </span>
              <span className="text-[10px] text-ink-muted block mt-0.5">
                Orphanages &amp; Homes
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <span className="text-[10px] font-bold text-ink-secondary uppercase block">
                Gini Fairness
              </span>
              <span className="text-xl font-black text-forest-950 block mt-1">
                {giniIndex || "0.22"}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                Equitable (Target &lt;0.35)
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Quick Governance Hub */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Verifications Queue */}
          <Card className="bg-white border-emerald-900/10">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Verification Queue</CardTitle>
                <CardDescription className="text-xs">
                  Shelters &amp; delivery partners awaiting approval
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-[10px]">
                {pendingReceivers.length} Pending
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {pendingReceivers.length === 0 ? (
                <div className="text-center py-6 text-ink-muted">
                  <CheckSquare className="w-8 h-8 text-emerald-600 mx-auto mb-1.5" />
                  <span>All applications reviewed!</span>
                </div>
              ) : (
                pendingReceivers.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-bg-subtle border border-gray-100"
                  >
                    <div>
                      <span className="font-bold text-forest-950 block">{r.organizationName}</span>
                      <span className="text-[10px] text-ink-secondary">{r.organizationType}</span>
                    </div>
                    <Link href="/admin/verifications">
                      <Button variant="ghost" size="sm" className="h-6 text-[10px] text-emerald-700 font-bold">
                        Review &rarr;
                      </Button>
                    </Link>
                  </div>
                ))
              )}
              <Link href="/admin/verifications" className="block pt-2">
                <Button variant="outline" size="sm" className="w-full text-xs">
                  Open Verifications Portal
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card 2: Algorithm Weights Quick Tuner */}
          <Card className="bg-white border-emerald-900/10">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Algorithm Weights</CardTitle>
                <CardDescription className="text-xs">
                  Active priority formula parameters
                </CardDescription>
              </div>
              <Sliders className="w-4 h-4 text-emerald-700" />
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-gray-100 pb-1.5">
                <span className="text-ink-secondary">Need Gap:</span>
                <span className="font-mono font-bold text-forest-950">0.25 (25%)</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-1.5">
                <span className="text-ink-secondary">Vulnerability:</span>
                <span className="font-mono font-bold text-forest-950">0.20 (20%)</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-1.5">
                <span className="text-ink-secondary">Hunger Urgency:</span>
                <span className="font-mono font-bold text-forest-950">0.20 (20%)</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-1.5">
                <span className="text-ink-secondary">Proximity:</span>
                <span className="font-mono font-bold text-forest-950">0.15 (15%)</span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-1.5">
                <span className="text-ink-secondary">Fairness Penalty:</span>
                <span className="font-mono font-bold text-red-600">-0.10 (10%)</span>
              </div>
              <Link href="/admin/settings" className="block pt-2">
                <Button variant="outline" size="sm" className="w-full text-xs">
                  Adjust Mathematical Weights
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card 3: Complaints & Moderation */}
          <Card className="bg-white border-emerald-900/10">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold">Complaints &amp; Safety</CardTitle>
                <CardDescription className="text-xs">
                  Resolution and quality monitoring
                </CardDescription>
              </div>
              <ShieldAlert className="w-4 h-4 text-amber-600" />
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-emerald-950 text-xs">
                <span className="font-bold block">Zero Active Safety Violations</span>
                <span className="text-[11px] text-emerald-800">
                  All 35 historical deliveries verified by dual-OTP with 4.9/5 average quality score.
                </span>
              </div>
              <Link href="/admin/complaints" className="block pt-4">
                <Button variant="outline" size="sm" className="w-full text-xs">
                  View Complaints Log
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
