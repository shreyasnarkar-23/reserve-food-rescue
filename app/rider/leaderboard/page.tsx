"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Award,
  Medal,
  Download,
  ArrowLeft,
  CheckCircle2,
  Utensils,
  Bike,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import jsPDF from "jspdf";

export default function RiderLeaderboardPage() {
  const [downloadingCert, setDownloadingCert] = useState(false);

  const leaderboard = [
    { rank: 1, name: "Suresh Gowda", deliveries: 28, meals: 2150, points: 750, badge: "NGO Champion" },
    { rank: 2, name: "Manjunath Swamy", deliveries: 22, meals: 1680, points: 620, badge: "Fleet Veteran" },
    { rank: 3, name: "Vikram Reddy (You)", deliveries: 18, meals: 1240, points: 480, badge: "Night Hero" },
    { rank: 4, name: "Farhan Ahmed", deliveries: 19, meals: 1350, points: 540, badge: "Cargo Master" },
    { rank: 5, name: "Divya Krishnan", deliveries: 15, meals: 980, points: 410, badge: "Speedy Courier" },
    { rank: 6, name: "Pooja Sharma", deliveries: 12, meals: 820, points: 320, badge: "Community Star" },
    { rank: 7, name: "Ananya Rao", deliveries: 11, meals: 740, points: 290, badge: "Punctual Hero" },
    { rank: 8, name: "Karthik Raman", deliveries: 8, meals: 550, points: 210, badge: "Rising Rescuer" },
  ];

  const handleDownloadCertificate = () => {
    setDownloadingCert(true);
    try {
      const doc = new jsPDF({
        orientation: "landscape",
      });

      // Background border
      doc.setDrawColor(20, 83, 45); // Forest green
      doc.setLineWidth(4);
      doc.rect(10, 10, 277, 190);

      doc.setDrawColor(163, 230, 53); // Lime accent
      doc.setLineWidth(1.5);
      doc.rect(13, 13, 271, 184);

      // Certificate Title
      doc.setTextColor(20, 83, 45);
      doc.setFontSize(28);
      doc.setFont("helvetica", "bold");
      doc.text("ReServe Sustainability Network", 148, 45, { align: "center" });

      doc.setFontSize(14);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 112, 103);
      doc.text("CERTIFICATE OF COMMUNITY EXCELLENCE & SERVICE", 148, 55, { align: "center" });

      doc.setFontSize(11);
      doc.setTextColor(23, 37, 28);
      doc.text("This official credential recognizes that volunteer logistics champion", 148, 75, { align: "center" });

      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(20, 83, 45);
      doc.text("Vikram Reddy", 148, 92, { align: "center" });

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(50, 60, 55);
      doc.text(
        "has actively served on the Bengaluru Urban Food Rescue fleet, completing 18 verified OTP deliveries,",
        148,
        110,
        { align: "center" }
      );
      doc.text(
        "transporting 1,240 wholesome surplus meals to verified child shelters and hospice institutions,",
        148,
        118,
        { align: "center" }
      );
      doc.text(
        "and preventing approximately 470 kg of landfill greenhouse gas (CO2e) emissions.",
        148,
        126,
        { align: "center" }
      );

      // Badges awarded line
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(20, 83, 45);
      doc.text("Earned Badges: First Delivery Hero • 1,000 Meals Moved • Night Hero", 148, 142, { align: "center" });

      // Signatures
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 112, 103);
      doc.text("Dr. Arvind Rao", 60, 170, { align: "center" });
      doc.text("Platform Administrator, ReServe", 60, 175, { align: "center" });

      doc.text(new Date().toLocaleDateString("en-IN", { dateStyle: "long" }), 235, 170, { align: "center" });
      doc.text("Authenticated Date", 235, 175, { align: "center" });

      doc.save("ReServe-Volunteer-Certificate-Vikram-Reddy.pdf");
    } catch (err) {
      console.error("Certificate generation error:", err);
    } finally {
      setDownloadingCert(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-subtle py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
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
                Gamification &amp; Recognition
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Bengaluru Chapter</span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Volunteer Hero Leaderboard
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Rankings based on OTP-verified deliveries, on-time pickups, and total meals transported.
            </p>
          </div>

          <Button
            variant="emerald"
            size="sm"
            onClick={handleDownloadCertificate}
            disabled={downloadingCert}
            className="gap-1.5 font-bold text-xs shadow-sm"
          >
            <Download className="w-4 h-4" />
            {downloadingCert ? "Generating..." : "Download Volunteer Certificate (PDF)"}
          </Button>
        </div>

        {/* Leaderboard Table */}
        <Card className="bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-bg-subtle border-b border-gray-200 text-ink-secondary uppercase font-semibold text-[10px]">
                <tr>
                  <th className="p-4">Rank</th>
                  <th className="p-4">Rider / Volunteer</th>
                  <th className="p-4">Verified Deliveries</th>
                  <th className="p-4">Meals Moved</th>
                  <th className="p-4">Badge Title</th>
                  <th className="p-4 text-right">Hero Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leaderboard.map((row) => {
                  const isUser = row.rank === 3;
                  return (
                    <tr
                      key={row.rank}
                      className={isUser ? "bg-emerald-50/60 font-bold" : "hover:bg-forest-50/40"}
                    >
                      <td className="p-4">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-forest-900 text-lime-accent font-black text-xs">
                          {row.rank}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-forest-950 block">{row.name}</span>
                        {isUser && (
                          <span className="text-[10px] text-emerald-700 font-semibold">
                            Logged in Rider
                          </span>
                        )}
                      </td>
                      <td className="p-4">{row.deliveries} runs</td>
                      <td className="p-4">{row.meals.toLocaleString()} meals</td>
                      <td className="p-4">
                        <Badge variant="secondary" className="text-[10px]">
                          {row.badge}
                        </Badge>
                      </td>
                      <td className="p-4 text-right font-black text-emerald-800 text-sm">
                        {row.points} pts
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
