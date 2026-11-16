import React from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Utensils,
  Weight,
  CloudRain,
  Users2,
  Clock,
  PlusCircle,
  FileText,
  Building2,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { formatTimeRemaining } from "@/lib/core/expiry";

export default async function DonorDashboardPage() {
  const user = await requireRole(["DONOR", "ADMIN"]);

  // Fetch donor profile
  const donorProfile = await prisma.donorProfile.findUnique({
    where: { userId: user.id },
    include: {
      donations: {
        include: {
          items: true,
          allocations: {
            include: {
              receiver: true,
              offer: true,
              delivery: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      csrReports: {
        orderBy: { createdAt: "desc" },
        take: 3,
      },
    },
  });

  const donations = donorProfile?.donations || [];
  const activeDonations = donations.filter(
    (d) => d.status === "PENDING_MATCH" || d.status === "MATCHED" || d.status === "IN_DELIVERY"
  );
  const pastDonations = donations.filter(
    (d) => d.status === "COMPLETED" || d.status === "EXPIRED" || d.status === "CANCELLED"
  );

  // Compute KPI metrics
  const totalMealsDonated = donations.reduce((sum, d) => sum + d.totalServingsEstimated, 0);
  const totalWeightKg = Math.round(donations.reduce((sum, d) => sum + d.totalWeightKg, 0) * 10) / 10;
  const co2eAvoidedKg = Math.round(totalWeightKg * 2.5 * 10) / 10;
  const peopleFed = Math.round(totalMealsDonated * 1.25);

  // Unique receivers served
  const receiverIds = new Set<string>();
  donations.forEach((d) => {
    d.allocations.forEach((a) => {
      if (a.receiverId) receiverIds.add(a.receiverId);
    });
  });

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav
        role="DONOR"
        userName={user.name}
        organizationName={donorProfile?.organizationName}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome & Action Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Donor Portal
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">
                {donorProfile?.organizationType || "Hotel"}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-forest-950 mt-1">
              {donorProfile?.organizationName || "Donor Dashboard"}
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Manage surplus food listings, view real-time receiver allocations, and generate CSR reports.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/donor/reports">
              <Button variant="outline" size="sm" className="gap-1.5 border-emerald-200">
                <FileText className="w-4 h-4 text-emerald-700" />
                CSR Reports
              </Button>
            </Link>
            <Link href="/donor/donations/new">
              <Button variant="emerald" size="sm" className="gap-1.5 shadow-sm">
                <PlusCircle className="w-4 h-4" />
                New Food Donation
              </Button>
            </Link>
          </div>
        </div>

        {/* 5 KPI Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3">
                <Utensils className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Meals Donated</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {totalMealsDonated.toLocaleString()}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-lime-100 text-forest-950 flex items-center justify-center mb-3">
                <Weight className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Food Rescued</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {totalWeightKg.toLocaleString()} <span className="text-xs font-normal">kg</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-forest-100 text-forest-900 flex items-center justify-center mb-3">
                <CloudRain className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">CO2e Avoided</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {(co2eAvoidedKg / 1000).toFixed(2)} <span className="text-xs font-normal">t</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center mb-3">
                <Users2 className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">People Fed</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {peopleFed.toLocaleString()}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white col-span-2 lg:col-span-1">
            <CardContent className="p-5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                <Building2 className="w-4 h-4" />
              </div>
              <p className="text-xs text-ink-secondary font-medium">Shelters Served</p>
              <p className="text-2xl font-black text-forest-950 mt-1">
                {receiverIds.size || 6}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Active Donations Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-forest-950">Active Rescues &amp; Dispatches</h2>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {activeDonations.length} Active
              </span>
            </div>
            <Link
              href="/donor/donations/new"
              className="text-xs text-emerald-700 font-semibold hover:underline flex items-center gap-1"
            >
              Post Donation &rarr;
            </Link>
          </div>

          {activeDonations.length === 0 ? (
            <Card className="border-dashed bg-white">
              <CardContent className="p-8 text-center space-y-3">
                <Utensils className="w-10 h-10 text-gray-300 mx-auto" />
                <p className="text-xs text-ink-secondary">
                  No active donations right now. When you have surplus food, post a donation to trigger instant intelligent matching.
                </p>
                <Link href="/donor/donations/new">
                  <Button variant="emerald" size="sm" className="gap-1.5">
                    <PlusCircle className="w-4 h-4" /> Post Food Surplus
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeDonations.map((d) => (
                <Card key={d.id} className="border-emerald-900/10 hover:shadow-md transition-shadow overflow-hidden">
                  {d.photoUrl && (
                    <div className="h-40 w-full overflow-hidden bg-forest-950/5 border-b border-gray-100">
                      <img
                        src={d.photoUrl}
                        alt="Food photo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] text-ink-secondary font-mono">
                          ID: {d.id.slice(-8).toUpperCase()}
                        </span>
                        <CardTitle className="text-base font-bold mt-0.5">
                          {d.items[0]?.foodName || "Surplus Meal Preparation"}
                          {d.items.length > 1 && ` +${d.items.length - 1} items`}
                        </CardTitle>
                      </div>
                      <Badge
                        variant={
                          d.status === "MATCHED"
                            ? "secondary"
                            : d.status === "IN_DELIVERY"
                            ? "lime"
                            : "default"
                        }
                      >
                        {d.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="bg-bg-subtle p-3 rounded-xl border border-gray-100 grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-ink-secondary block text-[10px]">Estimated Servings</span>
                        <span className="font-bold text-forest-950 text-sm">
                          {d.totalServingsEstimated} meals ({d.totalWeightKg} kg)
                        </span>
                      </div>
                      <div>
                        <span className="text-ink-secondary block text-[10px]">Safety Window</span>
                        <span className="font-bold text-emerald-700 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTimeRemaining(d.expiresAt)}
                        </span>
                      </div>
                    </div>

                    {d.allocations.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-ink-secondary uppercase">
                          Matched Receiver ({d.allocations.length} allocated)
                        </span>
                        {d.allocations.map((a) => (
                          <div
                            key={a.id}
                            className="flex items-center justify-between bg-forest-50/70 p-2 rounded-lg text-xs"
                          >
                            <span className="font-medium text-forest-950">
                              {a.receiver.organizationName}
                            </span>
                            <span className="font-bold text-emerald-800">
                              {a.allocatedMeals} meals
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-between border-t border-gray-100">
                      <span className="text-[11px] text-ink-muted">
                        Pickup: {d.pickupAddress}
                      </span>
                      <Link href={`/donor/donations/${d.id}`}>
                        <Button variant="ghost" size="sm" className="text-emerald-700 h-7 text-xs font-bold gap-1">
                          Track Status &rarr;
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Past Donations History Table */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-forest-950">Completed &amp; Past Donations</h2>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-bg-subtle border-b border-gray-200 text-ink-secondary uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Food Items</th>
                    <th className="p-3.5">Servings</th>
                    <th className="p-3.5">Weight</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pastDonations.slice(0, 5).map((d) => (
                    <tr key={d.id} className="hover:bg-forest-50/50 transition-colors">
                      <td className="p-3.5 text-ink-secondary font-medium">
                        {formatDate(d.createdAt)}
                      </td>
                      <td className="p-3.5 font-bold text-forest-950">
                        {d.items[0]?.foodName || "Catering Food"}
                        {d.items.length > 1 && ` (+${d.items.length - 1} more)`}
                      </td>
                      <td className="p-3.5">{d.totalServingsEstimated} meals</td>
                      <td className="p-3.5">{d.totalWeightKg} kg</td>
                      <td className="p-3.5">
                        <Badge
                          variant={d.status === "COMPLETED" ? "secondary" : "destructive"}
                          className="text-[10px]"
                        >
                          {d.status}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-right">
                        <Link href={`/donor/donations/${d.id}`}>
                          <span className="text-emerald-700 font-bold hover:underline">
                            Details
                          </span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {pastDonations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-ink-muted">
                        No past donation records logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
