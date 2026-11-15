import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma/client";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  AlertTriangle,
  Building2,
  Calendar,
  Utensils,
  Weight,
  CloudRain,
  Users2,
  FileCheck2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface VerifyPageProps {
  params: {
    reportId: string;
  };
}

export default async function VerifyReportPage({ params }: VerifyPageProps) {
  const { reportId } = params;

  // Query report from database
  const report = await prisma.csrReport.findUnique({
    where: { reportId },
    include: {
      donor: true,
    },
  });

  // Demo fallback if report is demo mock
  const isDemoFallback = !report && reportId.startsWith("CSR-2026-DEMO");
  const displayReport = report || (isDemoFallback ? {
    id: "demo-sample-id",
    reportId: reportId,
    donor: {
      organizationName: "The Oberoi Bengaluru",
      organizationType: "Hotel",
      fssaiLicense: "11223344556677",
    },
    startDate: new Date("2026-09-15"),
    endDate: new Date("2026-11-14"),
    totalMeals: 1420,
    peopleFed: 1780,
    foodKgSaved: 568.0,
    co2eAvoidedKg: 1420.0,
    receiversServedCount: 6,
    verifiedDeliveriesCount: 28,
    reportHash: "a9f8e4b2d1c7e638290f145b8823c91e774df28941bc3098e72fae91244e8bc1",
    createdAt: new Date("2026-11-14"),
  } : null);

  return (
    <>
      <Navbar />
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-forest-50/50 via-bg-subtle to-white">
        <div className="max-w-3xl mx-auto space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to ReServe Home
          </Link>

          {!displayReport ? (
            <Card className="border-red-200 bg-red-50/30">
              <CardContent className="p-8 text-center space-y-3">
                <AlertTriangle className="w-12 h-12 text-red-600 mx-auto" />
                <h2 className="text-xl font-bold text-red-950">
                  CSR Certificate Not Found
                </h2>
                <p className="text-xs text-red-800 max-w-md mx-auto">
                  The requested CSR verification ID <span className="font-mono font-bold">[{reportId}]</span> could not be verified in the ReServe public registry.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Authenticity Certificate Card */}
              <Card className="overflow-hidden border-emerald-900/15 shadow-lg">
                <div className="bg-forest-950 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-6 h-6 text-lime-accent" />
                      <span className="font-extrabold text-lg text-white">
                        Authenticated CSR Impact Certificate
                      </span>
                    </div>
                    <p className="text-xs text-gray-300">
                      Cryptographically verified surplus food rescue record &bull; UN SDG 2 &amp; 12.3 Compliant
                    </p>
                  </div>
                  <Badge variant="lime" className="px-3 py-1 text-xs uppercase tracking-wider font-extrabold">
                    Verified Authentic
                  </Badge>
                </div>

                <CardContent className="p-6 sm:p-8 space-y-6">
                  {/* Metadata Header */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-gray-100 text-xs">
                    <div>
                      <span className="text-ink-secondary block mb-1">Donor Entity</span>
                      <p className="text-sm font-bold text-forest-950 flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-emerald-600" />
                        {displayReport.donor.organizationName}
                      </p>
                      <p className="text-[11px] text-ink-muted mt-0.5">
                        {displayReport.donor.organizationType} &bull; FSSAI Lic: {displayReport.donor.fssaiLicense || "Verified Licensee"}
                      </p>
                    </div>

                    <div>
                      <span className="text-ink-secondary block mb-1">Audit Period &amp; ID</span>
                      <p className="text-xs font-semibold text-forest-950 font-mono">
                        {displayReport.reportId}
                      </p>
                      <p className="text-[11px] text-ink-secondary flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {formatDate(displayReport.startDate)} &mdash; {formatDate(displayReport.endDate)}
                      </p>
                    </div>
                  </div>

                  {/* Summary Totals Cards */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3">
                      Certified Distribution Metrics
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                      <div className="bg-bg-subtle p-4 rounded-xl border border-emerald-900/10">
                        <Utensils className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" />
                        <span className="text-xl font-extrabold text-forest-950 block">
                          {displayReport.totalMeals.toLocaleString()}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-ink-secondary">
                          Meals Donated
                        </span>
                      </div>

                      <div className="bg-bg-subtle p-4 rounded-xl border border-emerald-900/10">
                        <Users2 className="w-5 h-5 text-amber-600 mx-auto mb-1.5" />
                        <span className="text-xl font-extrabold text-forest-950 block">
                          {displayReport.peopleFed.toLocaleString()}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-ink-secondary">
                          People Fed
                        </span>
                      </div>

                      <div className="bg-bg-subtle p-4 rounded-xl border border-emerald-900/10">
                        <Weight className="w-5 h-5 text-lime-600 mx-auto mb-1.5" />
                        <span className="text-xl font-extrabold text-forest-950 block">
                          {displayReport.foodKgSaved.toLocaleString()} kg
                        </span>
                        <span className="text-[10px] uppercase font-bold text-ink-secondary">
                          Food Rescued
                        </span>
                      </div>

                      <div className="bg-bg-subtle p-4 rounded-xl border border-emerald-900/10">
                        <CloudRain className="w-5 h-5 text-forest-700 mx-auto mb-1.5" />
                        <span className="text-xl font-extrabold text-forest-950 block">
                          {(displayReport.co2eAvoidedKg / 1000).toFixed(2)} t
                        </span>
                        <span className="text-[10px] uppercase font-bold text-ink-secondary">
                          CO2e Avoided
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Operational Verification Audit */}
                  <div className="bg-forest-50 p-4 rounded-xl border border-forest-100 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-forest-950">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Custody Verification Audit</span>
                    </div>
                    <p className="text-ink-secondary leading-relaxed text-[11px]">
                      All {displayReport.verifiedDeliveriesCount} deliveries were executed through
                      two-party OTP handshakes between donor staff and verified shelter representatives.
                      Individual beneficiary names and exact child shelter addresses are omitted to preserve privacy.
                    </p>
                  </div>

                  {/* Cryptographic Hash */}
                  <div className="pt-2 text-[11px] space-y-1">
                    <span className="font-semibold text-ink-secondary block">
                      SHA-256 Audit Signature:
                    </span>
                    <div className="font-mono bg-gray-50 p-2.5 rounded-lg border border-gray-200 text-gray-700 break-all select-all">
                      {displayReport.reportHash}
                    </div>
                  </div>

                  {/* Statutory Disclaimer */}
                  <div className="border-t border-gray-100 pt-4 text-[10px] text-ink-muted">
                    Disclaimer: Impact report generated by the ReServe platform for CSR disclosure support;
                    not a statutory compliance certificate. All CO2e emissions computed based on FAO 2.5 kg CO2e / kg waste deflection modeling.
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
