"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  HeartHandshake,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Users,
  Leaf,
  Scale,
} from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 bg-gradient-to-b from-forest-50/60 via-bg-subtle to-white">
      {/* Background Decorative Rings */}
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[500px] h-[500px] bg-emerald-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[500px] h-[500px] bg-lime-100/50 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headlines & Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-emerald-100 border border-emerald-300 text-forest-900 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Bengaluru&apos;s Intelligent Food Rescue Network</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-forest-950 leading-[1.12]">
              Turning Surplus Food Into{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-forest-800 to-emerald-700 underline decoration-lime-accent decoration-wavy decoration-4">
                Someone&apos;s Next Meal.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-ink-secondary max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              ReServe is an intelligent surplus redistribution platform connecting
              hotels, caterers, and corporate cafeterias with verified shelters, orphanages,
              and communities in need—before edible food goes to waste.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link href="/register?role=DONOR" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="emerald"
                  className="w-full sm:w-auto gap-2 shadow-md hover:shadow-lg font-semibold"
                >
                  <HeartHandshake className="w-5 h-5" />
                  Donate Food
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
              <Link href="/register?role=RECEIVER" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto font-semibold border-forest-300 hover:bg-forest-50"
                >
                  Find Food (NGO / Shelter)
                </Button>
              </Link>
              <Link href="#calculator" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="ghost"
                  className="w-full sm:w-auto gap-1.5 text-forest-900"
                >
                  <Scale className="w-4 h-4 text-emerald-600" />
                  Servings Calculator
                </Button>
              </Link>
            </div>

            {/* Micro Trust Indicators */}
            <div className="pt-6 border-t border-emerald-900/10 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-ink-secondary">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>100% Verified Receiver Shelters</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>Strict Expiry &amp; Safe Handling</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span>Audited CSR Impact Reports</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md bg-white rounded-2xl border border-emerald-900/10 shadow-xl overflow-hidden p-6 space-y-5">
              {/* Top Banner inside card */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-forest-900">
                    Active Rescue Dispatch
                  </span>
                </div>
                <span className="text-[11px] bg-emerald-100 text-emerald-800 font-medium px-2 py-0.5 rounded">
                  OTP Verified
                </span>
              </div>

              {/* Donation Highlight */}
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-ink-primary text-base">
                      The Oberoi Bengaluru
                    </h4>
                    <p className="text-xs text-ink-secondary">
                      Banquet Surplus &bull; Prepared 45m ago
                    </p>
                  </div>
                  <span className="bg-lime-accent/30 text-forest-950 text-xs font-bold px-2.5 py-1 rounded-md">
                    120 Servings
                  </span>
                </div>
                <div className="bg-bg-subtle p-3 rounded-lg text-xs space-y-1.5 border border-emerald-900/5">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Vegetarian Biryani &amp; Dal</span>
                    <span className="font-semibold text-ink-primary">32.5 kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Safe Transit Window</span>
                    <span className="font-semibold text-emerald-700">1h 15m remaining</span>
                  </div>
                </div>
              </div>

              {/* Matched Receiver */}
              <div className="border-t border-dashed border-gray-200 pt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink-secondary uppercase tracking-wider text-[10px]">
                    Algorithmic Match &bull; Score 92/100
                  </span>
                  <span className="text-emerald-700 font-semibold">3.8 km away</span>
                </div>
                <div className="flex items-center gap-3 bg-forest-50 p-3 rounded-xl border border-emerald-100">
                  <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-xs text-forest-950 truncate">
                      Sneha Care Orphanage
                    </p>
                    <p className="text-[11px] text-ink-secondary">
                      78 Children &bull; 0 Meals received today
                    </p>
                  </div>
                </div>
              </div>

              {/* Live Metric Progress */}
              <div className="pt-2">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-ink-secondary font-medium">Volunteer Rider Assigned</span>
                  <span className="text-forest-900 font-bold">ETA 18 mins</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-600 h-2 rounded-full w-3/4 animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
