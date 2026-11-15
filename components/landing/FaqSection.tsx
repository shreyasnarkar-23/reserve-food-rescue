"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

export function FaqSection() {
  const faqs = [
    {
      q: "How does ReServe decide which receiver gets the food?",
      a: "ReServe uses a multi-factor priority index that balances need gap (headcount vs unfulfilled meals today), demographic vulnerability (children and elderly percentage), proximity to the donor, and historical fairness. A recent allocation penalty prevents the same central shelters from receiving repetitive surplus while distant shelters go hungry.",
    },
    {
      q: "What prevents spoiled or unsafe food from being distributed?",
      a: "Donors must complete a mandatory 5-point FSSAI safety checklist certifying freshness, hygienic storage, and absence of plated leftovers. ReServe computes safe transit windows based on storage conditions (e.g., 2 hours for room temperature, 4 hours for hot-held). If estimated travel exceeds this threshold, the donation is blocked or diverted to composting.",
    },
    {
      q: "How are deliveries verified without paper receipts?",
      a: "ReServe uses a two-phase OTP protocol. When the rider arrives at the donor location, the donor provides a secure 4-digit pickup OTP. Upon drop-off at the receiver shelter, the receiver verifies the food condition and provides a 4-digit drop-off OTP. Handover photos of the food (with face blurring reminders) can also be attached.",
    },
    {
      q: "Can unverified shelters receive food donations?",
      a: "No. Unverified shelters are strictly filtered out by the eligibility algorithm. An administrator must verify the NGO registration certificate, address, and contact details before any allocation offers can be dispatched.",
    },
    {
      q: "How do donors generate and verify CSR Impact Reports?",
      a: "Donors can select a date range to generate a branded CSR PDF report detailing total meals donated, beneficiaries fed, kilograms redirected, and CO2e greenhouse gas avoided. Each report carries a cryptographic hash and QR code linking to our public verification route (/verify/[reportId]).",
    },
  ];

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-1.5 bg-forest-100 text-forest-900 px-3 py-1 rounded-full text-xs font-bold mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-700" />
            Frequently Asked Questions
          </div>
          <h2 className="text-3xl font-extrabold text-forest-950 sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-ink-secondary">
            Everything you need to know about ReServe&apos;s redistribution algorithms, food safety, and compliance.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="border border-emerald-900/10 rounded-2xl overflow-hidden transition-all bg-white"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full text-left p-6 flex items-center justify-between gap-4 font-bold text-sm text-forest-950 hover:text-emerald-700 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-emerald-600 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-xs text-ink-secondary leading-relaxed border-t border-gray-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
