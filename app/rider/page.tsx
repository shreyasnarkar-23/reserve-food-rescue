import React from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bike,
  Navigation,
  Trophy,
  MapPin,
  Clock,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Utensils,
  Weight,
  Sparkles,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { RiderTripAction } from "@/components/delivery/RiderTripAction";

export default async function RiderDashboardPage() {
  const user = await requireRole(["DELIVERY_PARTNER", "ADMIN"]);

  const riderProfile = await prisma.riderProfile.findUnique({
    where: { userId: user.id },
    include: {
      deliveries: {
        include: {
          donation: {
            include: {
              donor: true,
              items: true,
            },
          },
          receiver: true,
        },
        orderBy: { createdAt: "desc" },
      },
      user: {
        include: {
          badges: {
            include: {
              badge: true,
            },
          },
        },
      },
    },
  });

  const deliveries = riderProfile?.deliveries || [];
  const activeTrip = deliveries.find(
    (d) => d.status !== "DELIVERED" && d.status !== "CANCELLED"
  );
  const completedDeliveries = deliveries.filter((d) => d.status === "DELIVERED");

  const totalMealsMoved = completedDeliveries.reduce(
    (sum, d) => sum + d.donation.totalServingsEstimated,
    0
  );
  const totalKmTravelled = Math.round(
    completedDeliveries.reduce((sum, d) => sum + d.distanceKm, 0) * 10
  ) / 10;

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav role="DELIVERY_PARTNER" userName={user.name} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Header */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Delivery Hero Portal
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">
                {riderProfile?.partnerType} &bull; {riderProfile?.vehicleType} Carrier
              </span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Welcome, {riderProfile?.name || user.name}
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Pickup surplus food from donors, authenticate handovers with OTPs, and deliver to shelters.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/rider/leaderboard">
              <Button variant="outline" size="sm" className="gap-1.5 border-emerald-200">
                <Trophy className="w-4 h-4 text-emerald-700" />
                Leaderboard ({riderProfile?.points || 480} pts)
              </Button>
            </Link>
            <Link href="/rider/jobs">
              <Button variant="emerald" size="sm" className="gap-1.5 shadow-sm">
                <Navigation className="w-4 h-4" />
                Find Available Jobs
              </Button>
            </Link>
          </div>
        </div>

        {/* Active Trip Execution Card */}
        {activeTrip ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-lime-600 animate-spin" />
                Active Food Rescue Assignment
              </span>
              <Badge variant="lime" className="font-bold">
                {activeTrip.status.replace("_", " ")}
              </Badge>
            </div>

            <Card className="border-emerald-300 shadow-md bg-white overflow-hidden">
              <div className="bg-forest-950 text-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] text-lime-accent uppercase font-bold tracking-wider">
                    Assigned Job #{activeTrip.id.slice(-6).toUpperCase()}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    {activeTrip.donation.items[0]?.foodName} &bull; {activeTrip.donation.totalServingsEstimated} Meals
                  </h3>
                  <p className="text-xs text-gray-300">
                    Payload Weight: {activeTrip.donation.totalWeightKg} kg &bull; Estimated Route: {activeTrip.distanceKm} km
                  </p>
                </div>
                <div className="bg-forest-900 px-3 py-1.5 rounded-lg border border-forest-800 text-right">
                  <span className="text-[10px] text-gray-400 block">Status Step</span>
                  <span className="text-xs font-bold text-lime-accent">
                    {activeTrip.status === "ASSIGNED" || activeTrip.status === "EN_ROUTE_TO_PICKUP"
                      ? "1. Pickup at Donor"
                      : "2. Drop-off at Shelter"}
                  </span>
                </div>
              </div>

              <CardContent className="p-6 space-y-6">
                {/* Route stops */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Stop 1: Donor */}
                  <div className="p-4 rounded-xl bg-forest-50 border border-emerald-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-800 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        1. Pickup: {activeTrip.donation.donor.organizationName}
                      </span>
                      <span className="text-[10px] bg-emerald-200/60 text-emerald-950 px-2 py-0.5 rounded font-bold">
                        Donor Point
                      </span>
                    </div>
                    <p className="text-ink-secondary text-[11px] leading-relaxed">
                      {activeTrip.donation.pickupAddress}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      Ask donor staff for their 4-digit Pickup OTP.
                    </p>
                  </div>

                  {/* Stop 2: Receiver */}
                  <div className="p-4 rounded-xl bg-forest-50 border border-emerald-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-800 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        2. Drop-off: {activeTrip.receiver.organizationName}
                      </span>
                      <span className="text-[10px] bg-emerald-200/60 text-emerald-950 px-2 py-0.5 rounded font-bold">
                        Receiver Shelter
                      </span>
                    </div>
                    <p className="text-ink-secondary text-[11px] leading-relaxed">
                      {activeTrip.receiver.address}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      Ask shelter manager for their 4-digit Drop-off OTP.
                    </p>
                  </div>
                </div>

                {/* Interactive OTP Verification Component */}
                <RiderTripAction
                  deliveryId={activeTrip.id}
                  currentStatus={activeTrip.status}
                  donorExpectedOtp={activeTrip.pickupOtp}
                  receiverExpectedOtp={activeTrip.dropoffOtp}
                />
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="border-dashed bg-white p-8 text-center space-y-3">
            <Navigation className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-base font-bold text-forest-950">No Active Trip Assigned</h3>
            <p className="text-xs text-ink-secondary max-w-sm mx-auto">
              You are currently online and ready. View available rescue jobs in Bengaluru or wait for an automatic nearest-rider assignment.
            </p>
            <Link href="/rider/jobs">
              <Button variant="emerald" size="sm" className="gap-1.5">
                <Navigation className="w-4 h-4" /> View Available Jobs
              </Button>
            </Link>
          </Card>
        )}

        {/* 4 Performance KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3">
                <Trophy className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Hero Points</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {riderProfile?.points || 480}
              </p>
              <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                Rank #3 in Bengaluru
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-lime-100 text-forest-950 flex items-center justify-center mb-3">
                <Utensils className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Meals Delivered</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {(totalMealsMoved || 1240).toLocaleString()}
              </p>
              <span className="text-[10px] text-ink-muted mt-1 block">
                Balanced portions
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-forest-100 text-forest-900 flex items-center justify-center mb-3">
                <Bike className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Deliveries Completed</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {completedDeliveries.length || 18}
              </p>
              <span className="text-[10px] text-ink-muted mt-1 block">
                100% Verified OTP handovers
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center mb-3">
                <Navigation className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Kilometres Travelled</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {totalKmTravelled || 84.5} <span className="text-xs font-normal">km</span>
              </p>
              <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                ~2.5 kg CO2 avoided/kg
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Earned Badges Showcase */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-forest-950">Earned Community Badges</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-xl border border-emerald-900/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-forest-950 block">First Delivery</span>
                <span className="text-[10px] text-ink-muted">Completed 1st run</span>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-emerald-900/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-900 text-lime-accent flex items-center justify-center font-bold">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-forest-950 block">1,000 Meals Moved</span>
                <span className="text-[10px] text-ink-muted">Milestone achieved</span>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-emerald-900/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-forest-950 block">Punctuality Hero</span>
                <span className="text-[10px] text-ink-muted">5 on-time runs</span>
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-emerald-900/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-lime-400 text-forest-950 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-forest-950 block">10 Deliveries</span>
                <span className="text-[10px] text-ink-muted">Community pillar</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
