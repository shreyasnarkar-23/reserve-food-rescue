import React from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShieldAlert,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  User,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AdminComplaintsPage() {
  const user = await requireRole(["ADMIN"]);

  const complaints = await prisma.complaint.findMany({
    include: {
      reporter: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-bg-subtle flex flex-col">
      <DashboardNav role="ADMIN" userName={user.name} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Overview
        </Link>

        {/* Title Bar */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Quality &amp; Safety Governance
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Incident Queue</span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Safety Complaints &amp; Incident Log
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Review and investigate reported food quality disputes, late delivery concerns, or packaging failures.
            </p>
          </div>

          <Badge variant="secondary" className="px-3 py-1 font-bold text-xs">
            {complaints.length} Reported Incidents
          </Badge>
        </div>

        {/* Complaints list */}
        <div className="space-y-4">
          {complaints.length === 0 ? (
            <Card className="border-dashed bg-white p-12 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="text-base font-bold text-forest-950">Clean Operational Record</h3>
              <p className="text-xs text-ink-secondary max-w-sm mx-auto">
                No active complaints or safety incidents reported across the Bengaluru network.
              </p>
            </Card>
          ) : (
            complaints.map((c) => (
              <Card key={c.id} className="border-gray-200 bg-white">
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <div>
                    <span className="text-[10px] text-ink-secondary font-mono">{c.id}</span>
                    <CardTitle className="text-sm font-bold mt-0.5">
                      Category: {c.category}
                    </CardTitle>
                  </div>
                  <Badge variant={c.status === "RESOLVED" ? "success" : "warning"}>
                    {c.status}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <p className="text-ink-primary bg-bg-subtle p-3 rounded-xl border border-gray-100">
                    {c.description}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-ink-muted pt-2 border-t border-gray-100">
                    <span>Filed by: {c.reporter.name}</span>
                    <span>Date: {formatDate(c.createdAt)}</span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
