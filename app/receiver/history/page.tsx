import React from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Utensils,
  Star,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Calendar,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { FeedbackModal } from "@/components/receiver/FeedbackModal";

export default async function ReceiverHistoryPage() {
  const user = await requireRole(["RECEIVER", "ADMIN"]);

  const receiverProfile = await prisma.receiverProfile.findUnique({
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
          rider: true,
          feedback: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const deliveries = receiverProfile?.deliveries || [];

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav
        role="RECEIVER"
        userName={user.name}
        organizationName={receiverProfile?.organizationName}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/receiver"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </Link>

        {/* Title Bar */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Shelter Records &amp; Quality Feedback
          </span>
          <h1 className="text-2xl font-black text-forest-950 mt-1">
            Food Rescue History &amp; Quality Ratings
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Confirm actual meals served to beneficiaries to keep donor and volunteer reliability scores updated.
          </p>
        </div>

        {/* Deliveries List */}
        <div className="space-y-4">
          {deliveries.length === 0 ? (
            <Card className="p-12 text-center text-xs text-ink-secondary border-dashed">
              No deliveries recorded yet.
            </Card>
          ) : (
            deliveries.map((del) => (
              <Card key={del.id} className="border-emerald-900/10 overflow-hidden bg-white">
                <div className="bg-bg-subtle p-4 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-700" />
                    <span className="font-bold text-sm text-forest-950">
                      {del.donation.donor.organizationName}
                    </span>
                    <Badge variant={del.status === "DELIVERED" ? "success" : "secondary"}>
                      {del.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-ink-secondary">
                    {del.deliveredAt ? formatDateTime(del.deliveredAt) : formatDate(del.createdAt)}
                  </span>
                </div>

                <CardContent className="p-5 space-y-3 text-xs">
                  {del.donation.photoUrl && (
                    <div className="h-44 w-full rounded-xl overflow-hidden border border-gray-100 bg-forest-950/5">
                      <img
                        src={del.donation.photoUrl}
                        alt={del.donation.items[0]?.foodName || "Surplus food"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-ink-secondary text-[11px] block">Food Preparation</span>
                      <span className="font-bold text-forest-950 block">
                        {del.donation.items[0]?.foodName || "Surplus Meal"}
                      </span>
                    </div>
                    <div>
                      <span className="text-ink-secondary text-[11px] block">Allocated Quantity</span>
                      <span className="font-bold text-forest-950 block">
                        {del.donation.totalServingsEstimated} meals ({del.donation.totalWeightKg} kg)
                      </span>
                    </div>
                    <div>
                      <span className="text-ink-secondary text-[11px] block">Delivery Courier</span>
                      <span className="font-bold text-forest-950 block">
                        {del.rider?.name || "Volunteer Partner"}
                      </span>
                    </div>
                  </div>

                  {del.feedback ? (
                    <div className="bg-forest-50 p-3.5 rounded-xl border border-emerald-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-forest-950 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Feedback Submitted &bull; Quality Rating: {del.feedback.foodQualityRating}/5 ★
                        </span>
                        <span className="text-[11px] font-semibold text-emerald-800">
                          {del.feedback.actualMealsServed} Meals Served
                        </span>
                      </div>
                      {del.feedback.comments && (
                        <p className="text-ink-secondary italic text-[11px]">
                          &ldquo;{del.feedback.comments}&rdquo;
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 flex items-center justify-between">
                      <span className="text-amber-900 font-medium text-xs flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Pending quality and meal count confirmation
                      </span>
                      <FeedbackModal
                        deliveryId={del.id}
                        expectedMeals={del.donation.totalServingsEstimated}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
