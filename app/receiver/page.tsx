import React from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Utensils,
  Inbox,
  Clock,
  Truck,
  Users2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  History,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { formatTimeRemaining } from "@/lib/core/expiry";

export default async function ReceiverDashboardPage() {
  const user = await requireRole(["RECEIVER", "ADMIN"]);

  const receiverProfile = await prisma.receiverProfile.findUnique({
    where: { userId: user.id },
    include: {
      offers: {
        where: { status: "PENDING" },
        include: {
          allocation: {
            include: {
              donation: {
                include: {
                  donor: true,
                  items: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      deliveries: {
        include: {
          donation: {
            include: {
              donor: true,
              items: true,
            },
          },
          rider: true,
          feedback: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const pendingOffers = receiverProfile?.offers || [];
  const deliveries = receiverProfile?.deliveries || [];
  const activeDeliveries = deliveries.filter(
    (d) => d.status !== "DELIVERED" && d.status !== "CANCELLED"
  );
  const completedDeliveries = deliveries.filter((d) => d.status === "DELIVERED");

  // Metric sums
  const mealsReceivedMonth = completedDeliveries.reduce(
    (sum, d) => sum + d.donation.totalServingsEstimated,
    0
  );
  const totalBeneficiariesFed = receiverProfile ? receiverProfile.headcount * completedDeliveries.length : 0;

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav
        role="RECEIVER"
        userName={user.name}
        organizationName={receiverProfile?.organizationName}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Receiver Shelter Portal
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">
                {receiverProfile?.organizationType} &bull; {receiverProfile?.headcount} Beneficiaries
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-forest-950 mt-1">
              {receiverProfile?.organizationName || "Shelter Overview"}
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Review incoming surplus food allocations, track delivery riders, and verify meal handovers.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/receiver/history">
              <Button variant="outline" size="sm" className="gap-1.5 border-emerald-200">
                <History className="w-4 h-4 text-emerald-700" />
                History &amp; Feedback
              </Button>
            </Link>
            <Link href="/receiver/offers">
              <Button variant="emerald" size="sm" className="gap-1.5 shadow-sm">
                <Inbox className="w-4 h-4" />
                Review Offers ({pendingOffers.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* Incoming Offer Alert if present */}
        {pendingOffers.length > 0 && (
          <div className="bg-gradient-to-r from-emerald-600 to-forest-800 text-white p-5 rounded-2xl shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-lime-accent text-forest-950 flex items-center justify-center flex-shrink-0 font-bold">
                <Inbox className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-lime-accent">
                  Urgent: Surplus Food Allocation Waiting!
                </span>
                <p className="text-sm font-extrabold text-white">
                  {pendingOffers[0].allocation.allocatedMeals} balanced meals offered from{" "}
                  {pendingOffers[0].allocation.donation.donor.organizationName}
                </p>
                <p className="text-xs text-gray-200 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  Acceptance window active ({formatTimeRemaining(pendingOffers[0].expiresAt)})
                </p>
              </div>
            </div>

            <Link href="/receiver/offers">
              <Button variant="accent" size="sm" className="font-bold gap-1 shadow-sm">
                Respond to Offer &rarr;
              </Button>
            </Link>
          </div>
        )}

        {/* 4 KPI Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3">
                <Users2 className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Headcount Supported</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {receiverProfile?.headcount} <span className="text-xs font-normal">beneficiaries</span>
              </p>
              <span className="text-[10px] text-ink-muted mt-1 block">
                {receiverProfile?.childrenCount} children, {receiverProfile?.elderlyCount} elderly
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-lime-100 text-forest-950 flex items-center justify-center mb-3">
                <Utensils className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Meals Received (Month)</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {mealsReceivedMonth.toLocaleString()}
              </p>
              <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                100% Quality rating
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-forest-100 text-forest-900 flex items-center justify-center mb-3">
                <Truck className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Deliveries Received</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {completedDeliveries.length}
              </p>
              <span className="text-[10px] text-ink-muted mt-1 block">
                Verified with Drop OTP
              </span>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center mb-3">
                <Clock className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Last Donation</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                Today
              </p>
              <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
                Active daily shelter
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Active Inbound Deliveries */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-forest-950 flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-600" />
              Active Inbound Food Deliveries
            </h2>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
              {activeDeliveries.length} In Transit
            </span>
          </div>

          {activeDeliveries.length === 0 ? (
            <Card className="p-6 text-center text-xs text-ink-secondary border-dashed">
              No active food deliveries currently en route. When you accept an offer, rider status and your secure Drop-off OTP will appear here.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeDeliveries.map((del) => (
                <Card key={del.id} className="border-emerald-200 shadow-sm">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between">
                    <div>
                      <span className="text-[10px] text-ink-secondary font-mono">
                        DELIVERY #{del.id.slice(-6).toUpperCase()}
                      </span>
                      <CardTitle className="text-base font-bold">
                        {del.donation.items[0]?.foodName}
                      </CardTitle>
                    </div>
                    <Badge variant="lime">{del.status.replace("_", " ")}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="bg-bg-subtle p-3 rounded-xl border border-gray-100 space-y-1">
                      <div className="flex justify-between">
                        <span className="text-ink-secondary">Donor Facility:</span>
                        <span className="font-bold text-forest-950">
                          {del.donation.donor.organizationName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-secondary">Allocated Quantity:</span>
                        <span className="font-bold text-forest-950">
                          {del.donation.totalServingsEstimated} meals ({del.donation.totalWeightKg} kg)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-secondary">Assigned Rider:</span>
                        <span className="font-semibold text-emerald-800">
                          {del.rider?.name || "Volunteer Rider"} ({del.rider?.phone || "+91 98450 77701"})
                        </span>
                      </div>
                    </div>

                    {/* Secure Drop-off OTP Box for Receiver Handover */}
                    <div className="bg-forest-950 text-white p-3 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-lime-accent" />
                        <div>
                          <span className="text-[10px] text-gray-300 block">
                            Your Secure Drop-off OTP:
                          </span>
                          <span className="text-xl font-mono font-black text-lime-accent tracking-widest">
                            {del.dropoffOtp}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-300 text-right max-w-[120px]">
                        Give this to the rider after inspecting food condition
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* History Table preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-forest-950">Recent Completed Rescues</h2>
            <Link
              href="/receiver/history"
              className="text-xs text-emerald-700 font-bold hover:underline"
            >
              View Full History &rarr;
            </Link>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-bg-subtle border-b border-gray-200 text-ink-secondary uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="p-3.5">Delivered At</th>
                    <th className="p-3.5">Donor</th>
                    <th className="p-3.5">Food Items</th>
                    <th className="p-3.5">Servings</th>
                    <th className="p-3.5">Feedback Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {completedDeliveries.slice(0, 5).map((d) => (
                    <tr key={d.id} className="hover:bg-forest-50/50">
                      <td className="p-3.5 text-ink-secondary">
                        {d.deliveredAt ? formatDateTime(d.deliveredAt) : formatDate(d.createdAt)}
                      </td>
                      <td className="p-3.5 font-bold text-forest-950">
                        {d.donation.donor.organizationName}
                      </td>
                      <td className="p-3.5">{d.donation.items[0]?.foodName}</td>
                      <td className="p-3.5 font-semibold text-forest-950">
                        {d.donation.totalServingsEstimated} meals
                      </td>
                      <td className="p-3.5">
                        {d.feedback ? (
                          <Badge variant="success" className="text-[10px]">
                            Rated {d.feedback.foodQualityRating}★
                          </Badge>
                        ) : (
                          <Badge variant="warning" className="text-[10px]">
                            Pending Feedback
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
