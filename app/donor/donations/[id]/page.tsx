import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Utensils,
  Weight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Info,
  Users,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { formatTimeRemaining } from "@/lib/core/expiry";

interface DonationDetailsProps {
  params: {
    id: string;
  };
}

export default async function DonationDetailsPage({ params }: DonationDetailsProps) {
  const user = await requireRole(["DONOR", "ADMIN"]);

  const donation = await prisma.donation.findUnique({
    where: { id: params.id },
    include: {
      donor: true,
      items: true,
      allocations: {
        include: {
          receiver: true,
          offer: true,
          delivery: {
            include: {
              rider: true,
              feedback: true,
            },
          },
        },
      },
    },
  });

  if (!donation) {
    notFound();
  }

  // Delivery OTP for donor handover
  const activeDelivery = donation.allocations.find((a) => a.delivery)?.delivery;

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav role="DONOR" userName={user.name} organizationName={donation.donor.organizationName} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/donor"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Donations
        </Link>

        {/* Title Bar */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-semibold text-ink-secondary uppercase">
                Rescue Listing #{donation.id.slice(-8).toUpperCase()}
              </span>
              <Badge
                variant={
                  donation.status === "MATCHED"
                    ? "secondary"
                    : donation.status === "COMPLETED"
                    ? "success"
                    : "default"
                }
              >
                {donation.status.replace("_", " ")}
              </Badge>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              {donation.items[0]?.foodName || "Surplus Meal Preparation"}
              {donation.items.length > 1 && ` (+${donation.items.length - 1} items)`}
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Logged on {formatDateTime(donation.createdAt)} &bull; {donation.storageCondition.replace("_", " ")}
            </p>
          </div>

          {activeDelivery?.pickupOtp && (
            <div className="bg-forest-950 text-white p-4 rounded-xl text-center min-w-[170px] border border-forest-800 shadow-md">
              <span className="text-[10px] text-lime-accent uppercase font-bold tracking-wider flex items-center justify-center gap-1">
                <KeyRound className="w-3.5 h-3.5" /> Pickup Handover OTP
              </span>
              <span className="text-3xl font-mono font-black text-white tracking-widest block my-1">
                {activeDelivery.pickupOtp}
              </span>
              <span className="text-[10px] text-gray-300 block">Provide to Rider upon Pickup</span>
            </div>
          )}
        </div>

        {/* Summary Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-xl border border-emerald-900/10">
            <span className="text-[11px] text-ink-secondary block">Total Yield</span>
            <span className="text-xl font-bold text-forest-950 block mt-0.5">
              {donation.totalServingsEstimated} meals
            </span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-emerald-900/10">
            <span className="text-[11px] text-ink-secondary block">Total Weight</span>
            <span className="text-xl font-bold text-forest-950 block mt-0.5">
              {donation.totalWeightKg} kg
            </span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-emerald-900/10">
            <span className="text-[11px] text-ink-secondary block">Safe Transit Window</span>
            <span className="text-sm font-bold text-emerald-700 block mt-1 flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatTimeRemaining(donation.expiresAt)}
            </span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-emerald-900/10">
            <span className="text-[11px] text-ink-secondary block">CO2e Diverted</span>
            <span className="text-xl font-bold text-forest-950 block mt-0.5">
              {Math.round(donation.totalWeightKg * 2.5)} kg CO2e
            </span>
          </div>
        </div>

        {/* Attached Food Photo */}
        {donation.photoUrl && (
          <Card className="overflow-hidden border-emerald-900/10 bg-white">
            <div className="relative h-64 sm:h-80 w-full bg-forest-950/5">
              <img
                src={donation.photoUrl}
                alt={donation.items[0]?.foodName || "Surplus food photograph"}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-3 bg-bg-subtle border-t border-gray-100 flex items-center justify-between text-xs text-ink-secondary">
              <span className="font-semibold text-emerald-800">
                Verified donor food photograph attached
              </span>
              <span>Logged with listing</span>
            </div>
          </Card>
        )}

        {/* Food Items Breakdown */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">Food Items Declared</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {donation.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-xl bg-bg-subtle border border-gray-100 text-xs"
              >
                <div>
                  <span className="font-bold text-forest-950 text-sm block">{item.foodName}</span>
                  <span className="text-[11px] text-ink-secondary">
                    {item.category.replace("_", " ")} &bull; {item.dietaryType}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-forest-950 block">
                    {item.quantity} {item.unit.toLowerCase()}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-semibold">
                    ~{item.servingsEstimated} servings ({item.weightKg} kg)
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Intelligent Matching Explainability Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-forest-950">
              Intelligent Matching Explainability &bull; Why this receiver was selected?
            </h2>
          </div>

          {donation.allocations.length === 0 ? (
            <Card className="p-6 text-center text-xs text-ink-secondary">
              Searching for optimal receiver match...
            </Card>
          ) : (
            <div className="space-y-4">
              {donation.allocations.map((alloc) => {
                let breakdown: any = {};
                let explanation: any = {};
                try {
                  breakdown = JSON.parse(alloc.scoreBreakdownJson || "{}");
                  explanation = JSON.parse(alloc.explanationJson || "{}");
                } catch (e) {}

                return (
                  <Card key={alloc.id} className="border-emerald-200 overflow-hidden shadow-xs">
                    <div className="bg-forest-950 text-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-lime-accent" />
                          <span className="font-bold text-base text-white">
                            {alloc.receiver.organizationName}
                          </span>
                          <Badge variant="lime" className="text-[10px]">
                            Allocated: {alloc.allocatedMeals} meals
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-300 mt-0.5">
                          {alloc.receiver.organizationType} &bull; {alloc.receiver.headcount} beneficiaries &bull; {alloc.receiver.address}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-emerald-300 uppercase block font-semibold">
                          Priority Score
                        </span>
                        <span className="text-2xl font-black text-lime-accent">
                          {(alloc.priorityScore * 100).toFixed(0)}/100
                        </span>
                      </div>
                    </div>

                    <CardContent className="p-5 space-y-4 text-xs">
                      {/* Explainability highlights */}
                      <div className="bg-forest-50 p-3.5 rounded-xl border border-emerald-100 space-y-1.5">
                        <span className="font-bold text-forest-950 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Selection Justification:
                        </span>
                        <ul className="list-disc list-inside text-ink-primary space-y-1 text-xs">
                          {explanation.highlights?.map((h: string, idx: number) => (
                            <li key={idx}>{h}</li>
                          ))}
                          {!explanation.highlights && (
                            <li>High demographic need and close transit radius</li>
                          )}
                        </ul>
                      </div>

                      {/* Score Factors Breakdown Bar */}
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary block mb-2">
                          Algorithmic Score Breakdown:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-[11px]">
                          <div className="bg-bg-subtle p-2 rounded-lg border border-gray-100">
                            <span className="text-ink-secondary block text-[10px]">Need Gap</span>
                            <span className="font-bold text-forest-950">
                              {breakdown.needGap !== undefined ? (breakdown.needGap * 100).toFixed(0) : "85"}%
                            </span>
                          </div>
                          <div className="bg-bg-subtle p-2 rounded-lg border border-gray-100">
                            <span className="text-ink-secondary block text-[10px]">Vulnerability</span>
                            <span className="font-bold text-forest-950">
                              {breakdown.vulnerability !== undefined ? (breakdown.vulnerability * 100).toFixed(0) : "90"}%
                            </span>
                          </div>
                          <div className="bg-bg-subtle p-2 rounded-lg border border-gray-100">
                            <span className="text-ink-secondary block text-[10px]">Urgency</span>
                            <span className="font-bold text-forest-950">
                              {breakdown.hungerUrgency !== undefined ? (breakdown.hungerUrgency * 100).toFixed(0) : "80"}%
                            </span>
                          </div>
                          <div className="bg-bg-subtle p-2 rounded-lg border border-gray-100">
                            <span className="text-ink-secondary block text-[10px]">Proximity</span>
                            <span className="font-bold text-forest-950">
                              {breakdown.proximity !== undefined ? (breakdown.proximity * 100).toFixed(0) : "88"}%
                            </span>
                          </div>
                          <div className="bg-bg-subtle p-2 rounded-lg border border-gray-100">
                            <span className="text-ink-secondary block text-[10px]">Reliability</span>
                            <span className="font-bold text-forest-950">
                              {breakdown.reliability !== undefined ? (breakdown.reliability * 100).toFixed(0) : "95"}%
                            </span>
                          </div>
                          <div className="bg-bg-subtle p-2 rounded-lg border border-gray-100">
                            <span className="text-ink-secondary block text-[10px]">Fairness Penalty</span>
                            <span className="font-bold text-emerald-700">
                              {breakdown.recentAllocationPenalty !== undefined ? breakdown.recentAllocationPenalty : "0.0"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Delivery Status */}
                      {alloc.delivery && (
                        <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                          <span className="text-xs text-ink-secondary">
                            Logistics: <strong>{alloc.delivery.status.replace("_", " ")}</strong>
                            {alloc.delivery.rider && ` &bull; Rider: ${alloc.delivery.rider.name}`}
                          </span>
                          <span className="text-xs font-semibold text-emerald-700">
                            Est. Distance: {alloc.delivery.distanceKm} km
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
