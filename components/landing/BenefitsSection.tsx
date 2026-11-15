import React from "react";
import {
  Building2,
  Heart,
  Bike,
  Award,
  ShieldCheck,
  BarChart,
  BadgeCheck,
  TrendingUp,
} from "lucide-react";

export function BenefitsSection() {
  return (
    <section className="py-20 bg-bg-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">
            Multi-Stakeholder Value
          </h2>
          <p className="text-3xl font-extrabold text-forest-950 sm:text-4xl">
            Designed for Donors, Receivers &amp; Volunteers
          </p>
          <p className="mt-3 text-sm text-ink-secondary">
            A sustainable platform where every stakeholder gains accountability, recognition, and measurable impact.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Donors Card */}
          <div className="bg-white rounded-2xl p-8 border border-emerald-900/10 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="w-12 h-12 rounded-xl bg-forest-900 text-lime-accent flex items-center justify-center mb-6">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-forest-950 mb-3">
                For Food Donors
              </h3>
              <p className="text-xs text-ink-secondary mb-6 leading-relaxed">
                Hotels, corporate canteens, catering services, and wedding venues transform surplus waste into social equity.
              </p>
              <ul className="space-y-3 text-xs text-ink-primary">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Verified NGO receivers with OTP custody proof</span>
                </li>
                <li className="flex items-start gap-2">
                  <BarChart className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Branded CSR Impact Reports with QR verification</span>
                </li>
                <li className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Automated greenhouse gas (CO2e) avoidance audits</span>
                </li>
                <li className="flex items-start gap-2">
                  <BadgeCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>FSSAI-aligned food safety checklist and tracking</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Receivers Card */}
          <div className="bg-white rounded-2xl p-8 border border-emerald-900/10 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-6">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-forest-950 mb-3">
                For Shelters &amp; NGOs
              </h3>
              <p className="text-xs text-ink-secondary mb-6 leading-relaxed">
                Orphanages, destitute homes, and community kitchens receive safe, wholesome food tailored to their headcount.
              </p>
              <ul className="space-y-3 text-xs text-ink-primary">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Strict dietary compatibility filters (Veg, Vegan, Jain)</span>
                </li>
                <li className="flex items-start gap-2">
                  <BarChart className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Fairness-first matching prevents repeat starvation</span>
                </li>
                <li className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Live 10-minute acceptance window with fallback reassignment</span>
                </li>
                <li className="flex items-start gap-2">
                  <BadgeCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Post-delivery feedback to rate quality and portion accuracy</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Volunteers Card */}
          <div className="bg-white rounded-2xl p-8 border border-emerald-900/10 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="w-12 h-12 rounded-xl bg-lime-accent text-forest-950 flex items-center justify-center mb-6">
                <Bike className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-forest-950 mb-3">
                For Delivery Heroes
              </h3>
              <p className="text-xs text-ink-secondary mb-6 leading-relaxed">
                Volunteer riders and NGO fleets mobilize hyper-locally across Bengaluru to ensure zero food is delayed.
              </p>
              <ul className="space-y-3 text-xs text-ink-primary">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Optimized 2 km cluster batching for minimal detour time</span>
                </li>
                <li className="flex items-start gap-2">
                  <Award className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Gamified badges: Night Hero, 1,000 Meals Moved</span>
                </li>
                <li className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Official Volunteer Certificate generation for university credit</span>
                </li>
                <li className="flex items-start gap-2">
                  <BadgeCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Turn-by-turn Leaflet interactive route maps</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
