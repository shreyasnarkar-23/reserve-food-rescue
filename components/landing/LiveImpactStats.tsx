"use client";

import React from "react";
import { Utensils, Weight, CloudRain, Users2, ShieldAlert } from "lucide-react";

interface LiveImpactStatsProps {
  initialStats?: {
    totalMeals: number;
    totalKg: number;
    co2eAvoidedTonnes: number;
    peopleFed: number;
    verifiedShelters: number;
  };
}

export function LiveImpactStats({ initialStats }: LiveImpactStatsProps) {
  // Default values matching seed data if not supplied
  const stats = initialStats || {
    totalMeals: 24850,
    totalKg: 9940,
    co2eAvoidedTonnes: 24.85,
    peopleFed: 31200,
    verifiedShelters: 15,
  };

  return (
    <section id="impact" className="py-16 bg-white border-y border-emerald-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">
            Real-Time Community Footprint
          </h2>
          <p className="text-3xl font-extrabold text-forest-950 sm:text-4xl">
            Measurable Environmental &amp; Social Impact
          </p>
          <p className="mt-3 text-sm text-ink-secondary">
            Every donation is tracked from pickup to plate. All environmental estimates are calculated
            using 2.5 kg CO2e saved per 1 kg of edible food redirected from landfill decomposition.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {/* Card 1: Meals */}
          <div className="bg-bg-subtle rounded-2xl p-6 border border-emerald-900/10 hover:border-emerald-500/30 transition-all text-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-4">
              <Utensils className="w-6 h-6" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-950">
              {stats.totalMeals.toLocaleString()}
            </p>
            <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider mt-1">
              Balanced Meals Rescued
            </p>
          </div>

          {/* Card 2: Food Kg */}
          <div className="bg-bg-subtle rounded-2xl p-6 border border-emerald-900/10 hover:border-emerald-500/30 transition-all text-center">
            <div className="w-12 h-12 rounded-xl bg-lime-100 text-forest-950 flex items-center justify-center mx-auto mb-4">
              <Weight className="w-6 h-6" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-950">
              {stats.totalKg.toLocaleString()} <span className="text-lg font-bold">kg</span>
            </p>
            <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider mt-1">
              Food Saved from Landfill
            </p>
          </div>

          {/* Card 3: CO2e */}
          <div className="bg-bg-subtle rounded-2xl p-6 border border-emerald-900/10 hover:border-emerald-500/30 transition-all text-center">
            <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center mx-auto mb-4">
              <CloudRain className="w-6 h-6" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-950">
              {stats.co2eAvoidedTonnes} <span className="text-lg font-bold">t</span>
            </p>
            <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider mt-1">
              CO2e Avoided (Tonnes)
            </p>
          </div>

          {/* Card 4: Beneficiaries */}
          <div className="bg-bg-subtle rounded-2xl p-6 border border-emerald-900/10 hover:border-emerald-500/30 transition-all text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto mb-4">
              <Users2 className="w-6 h-6" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-950">
              {stats.peopleFed.toLocaleString()}
            </p>
            <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider mt-1">
              Beneficiaries Fed
            </p>
          </div>
        </div>

        {/* Demo Disclaimer notice */}
        <div className="mt-8 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted bg-gray-50 border border-gray-200 px-3 py-1 rounded-full">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            Active platform prototype &bull; Baseline statistics populated from Bengaluru 60-day historical simulation dataset.
          </span>
        </div>
      </div>
    </section>
  );
}
