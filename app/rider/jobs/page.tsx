import React from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Navigation,
  MapPin,
  Clock,
  Sparkles,
  Weight,
  Layers,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default async function RiderJobsPage() {
  const user = await requireRole(["DELIVERY_PARTNER", "ADMIN"]);

  // Available pickup opportunities across Bengaluru
  const availableJobs = [
    {
      id: "JOB-BLR-01",
      donorName: "Palace Grounds Royal Ballroom",
      donorAddress: "Sadashivanagar, Bengaluru",
      receiverName: "Nightingale Elders Care Home",
      receiverAddress: "Malleshwaram West, Bengaluru",
      distanceKm: 3.2,
      weightKg: 28.0,
      meals: 75,
      isBatched: true,
      batchDetails: "Batched Route: 2 pickups within 1.2 km saves 22 mins travel time",
      safeWindowRemaining: "1h 45m left",
      rewardPoints: 65,
    },
    {
      id: "JOB-BLR-02",
      donorName: "Nagarjuna Andhra Meals",
      donorAddress: "100ft Road, Indiranagar, Bengaluru",
      receiverName: "St. Mary's Shelter for Destitute Men",
      receiverAddress: "Ulsoor, Bengaluru",
      distanceKm: 2.8,
      weightKg: 18.5,
      meals: 45,
      isBatched: false,
      safeWindowRemaining: "2h 10m left",
      rewardPoints: 40,
    },
    {
      id: "JOB-BLR-03",
      donorName: "Mavalli Tiffin Room (MTR 1924)",
      donorAddress: "Lalbagh Road, Mavalli, Bengaluru",
      receiverName: "Asha Kiran Orphanage",
      receiverAddress: "4th Block, Jayanagar, Bengaluru",
      distanceKm: 4.1,
      weightKg: 22.0,
      meals: 60,
      isBatched: false,
      safeWindowRemaining: "1h 20m left",
      rewardPoints: 50,
    },
  ];

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav role="DELIVERY_PARTNER" userName={user.name} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/rider"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Rider Dashboard
        </Link>

        {/* Title Bar */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Logistics Dispatch Pool
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Bengaluru Urban Grid</span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Available Food Rescue Runs
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Pickup jobs ranked by proximity. Nearest-neighbour 2 km batching reduces transit emissions.
            </p>
          </div>

          <Badge variant="lime" className="px-3 py-1 font-bold text-xs">
            {availableJobs.length} Jobs Ready
          </Badge>
        </div>

        {/* Jobs list */}
        <div className="space-y-4">
          {availableJobs.map((job) => (
            <Card key={job.id} className="border-emerald-200 overflow-hidden bg-white shadow-xs">
              <div className="bg-forest-950 text-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-lime-accent">
                    {job.id}
                  </span>
                  {job.isBatched && (
                    <Badge variant="lime" className="text-[10px] gap-1 font-extrabold">
                      <Layers className="w-3 h-3" /> 2 km Batched Route
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold bg-forest-900 border border-forest-800 px-2.5 py-1 rounded text-lime-accent">
                    +{job.rewardPoints} Hero Pts
                  </span>
                </div>
              </div>

              <CardContent className="p-5 space-y-4 text-xs">
                {job.isBatched && (
                  <div className="bg-lime-50 border border-lime-200 p-2.5 rounded-xl text-forest-950 flex items-center gap-2 text-xs font-semibold">
                    <Sparkles className="w-4 h-4 text-lime-700 flex-shrink-0" />
                    <span>{job.batchDetails}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Pickup */}
                  <div className="p-3.5 rounded-xl bg-bg-subtle border border-gray-100 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-ink-secondary block">
                      1. Pickup Venue
                    </span>
                    <span className="font-bold text-forest-950 text-xs block">
                      {job.donorName}
                    </span>
                    <span className="text-ink-secondary text-[11px] block">{job.donorAddress}</span>
                  </div>

                  {/* Drop-off */}
                  <div className="p-3.5 rounded-xl bg-bg-subtle border border-gray-100 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-ink-secondary block">
                      2. Drop-off Destination
                    </span>
                    <span className="font-bold text-forest-950 text-xs block">
                      {job.receiverName}
                    </span>
                    <span className="text-ink-secondary text-[11px] block">{job.receiverAddress}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100 text-ink-secondary">
                  <div className="flex items-center gap-4 text-xs">
                    <span>
                      Cargo: <strong>{job.meals} meals ({job.weightKg} kg)</strong>
                    </span>
                    <span>
                      Distance: <strong>{job.distanceKm} km</strong>
                    </span>
                    <span className="text-emerald-700 font-semibold">
                      Window: {job.safeWindowRemaining}
                    </span>
                  </div>

                  <Link href="/rider">
                    <Button variant="emerald" size="sm" className="gap-1 font-bold shadow-sm">
                      Accept Assignment &rarr;
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
