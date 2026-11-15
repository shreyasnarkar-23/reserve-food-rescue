import React from "react";
import {
  Sparkles,
  Calculator,
  Compass,
  CheckCircle,
  Truck,
  FileCheck2,
} from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Donation & Safety Verification",
      description:
        "Donor logs surplus items, storage condition, and packaging. The platform computes safe transit window and enforces mandatory safety checks.",
      icon: Sparkles,
      color: "bg-emerald-600",
    },
    {
      num: "02",
      title: "Smart Servings Calculation",
      description:
        "Raw weight and vessels are converted into balanced meals (main carb + side curry) and adjusted for children and elderly demographic factors.",
      icon: Calculator,
      color: "bg-forest-800",
    },
    {
      num: "03",
      title: "Intelligent Multi-Factor Matching",
      description:
        "ReServe ranks verified shelters by need gap, demographic vulnerability, transit proximity, and fairness penalties to prevent unfair repeated allocation.",
      icon: Compass,
      color: "bg-lime-600",
    },
    {
      num: "04",
      title: "OTP-Secured Logistics",
      description:
        "Volunteers or riders receive batched pickups. Pickup and drop-off are verified via unique server-generated OTPs ensuring complete custody tracking.",
      icon: Truck,
      color: "bg-emerald-700",
    },
    {
      num: "05",
      title: "Feedback & CSR Reporting",
      description:
        "Receivers confirm meals served and quality. Donors generate tamper-evident CSR reports with QR verification codes compliant with UN SDG 2 & 12.3.",
      icon: FileCheck2,
      color: "bg-forest-900",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-bg-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">
            End-To-End Architecture
          </h2>
          <p className="text-3xl font-extrabold text-forest-950 sm:text-4xl">
            More Than Just a Food Listing Platform
          </p>
          <p className="mt-3 text-sm text-ink-secondary">
            ReServe dynamically calculates servings, evaluates safe thermal holding limits,
            fairly allocates portions, and verifies handovers with cryptographic proof.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-emerald-900/10 shadow-sm relative flex flex-col justify-between hover:-translate-y-1 transition-transform"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black text-emerald-300">
                      {step.num}
                    </span>
                    <div
                      className={`w-10 h-10 rounded-xl ${step.color} text-white flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-forest-950 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Automated in ReServe</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
