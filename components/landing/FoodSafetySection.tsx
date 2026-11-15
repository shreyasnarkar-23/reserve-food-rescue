import React from "react";
import {
  ShieldAlert,
  ThermometerSnowflake,
  Flame,
  ClockAlert,
  CheckCircle2,
  Recycle,
} from "lucide-react";

export function FoodSafetySection() {
  const safetyRules = [
    {
      title: "Room Temperature Cooked",
      duration: "Strict 2-Hour Window",
      temp: "Ambient (~25°C)",
      desc: "Cooked meals without external thermal holding must reach beneficiaries within 2 hours of packing.",
      icon: ClockAlert,
      color: "text-amber-600 bg-amber-50 border-amber-200",
    },
    {
      title: "Hot-Held Catering",
      duration: "4-Hour Thermal Window",
      temp: "Maintained > 60°C",
      desc: "Food held in heated catering bain-maries receives up to a 4-hour window under hygienic seal.",
      icon: Flame,
      color: "text-orange-600 bg-orange-50 border-orange-200",
    },
    {
      title: "Refrigerated Surplus",
      duration: "24-Hour Cold Chain",
      temp: "Maintained < 5°C",
      desc: "Rapidly chilled banquet surplus maintained below 5°C can be dispatched safely within 24 hours.",
      icon: ThermometerSnowflake,
      color: "text-blue-600 bg-blue-50 border-blue-200",
    },
  ];

  return (
    <section id="safety" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 bg-forest-100 text-forest-900 px-3 py-1 rounded-full text-xs font-bold mb-3">
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-700" />
            Zero-Tolerance Protocol
          </div>
          <h2 className="text-3xl font-extrabold text-forest-950 sm:text-4xl">
            Food Safety &amp; Expiry Governance
          </h2>
          <p className="mt-3 text-sm text-ink-secondary">
            ReServe does not treat surplus food lightly. Every listing requires strict donor certification,
            transit time verification against thermal decay, and automated diversion when thresholds expire.
          </p>
        </div>

        {/* 3 Thermal Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {safetyRules.map((rule, idx) => {
            const Icon = rule.icon;
            return (
              <div
                key={idx}
                className={`rounded-2xl p-6 border ${rule.color} flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {rule.temp}
                    </span>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-forest-950 mb-1">
                    {rule.title}
                  </h3>
                  <span className="text-xs font-extrabold text-emerald-800 block mb-3">
                    {rule.duration}
                  </span>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mandatory Checklist & Compost Diversion Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-bg-subtle p-8 rounded-3xl border border-emerald-900/10">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xl font-bold text-forest-950">
              Mandatory Donor Self-Declaration Checklist
            </h3>
            <p className="text-xs text-ink-secondary">
              Donation creation is blocked until the donor confirms all 5 regulatory safety attestations:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-ink-primary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Food is freshly prepared, never stale</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Never plated or individual leftovers</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Hygienically covered in food-grade containers</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Accurate preparation &amp; packing timestamp</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-emerald-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <Recycle className="w-5 h-5 text-emerald-600" />
              <span>Closed-Loop Compost Diversion</span>
            </div>
            <p className="text-xs text-ink-secondary leading-relaxed">
              If safe transit time elapses, ReServe automatically disallows human consumption.
              Instead, donors are routed to verified organic composters and biomethanation plants
              to eliminate landfill methane emissions.
            </p>
            <div className="bg-forest-50 p-2.5 rounded-lg text-[11px] text-forest-900 font-medium">
              Notice: Operational safety timers provide systemic safeguards but do not substitute for visual and olfactory inspection before meal service.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
