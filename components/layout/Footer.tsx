import React from "react";
import Link from "next/link";
import { UtensilsCrossed, Heart, Shield, CheckCircle2, Globe2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-forest-950 text-white pt-16 pb-12 border-t border-forest-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-forest-800">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                ReServe
              </span>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              Intelligent surplus food redistribution connecting Bengaluru&apos;s food
              producers with verified orphanages, shelters, and communities in need.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-lime-accent font-medium">
              <span className="inline-block w-2 h-2 rounded-full bg-lime-accent animate-pulse"></span>
              Rescue Food &bull; Reduce Waste &bull; Feed Lives
            </div>
          </div>

          {/* Column 2: Platform Roles */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-200 mb-4">
              Platform Portals
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link href="/register?role=DONOR" className="hover:text-emerald-400 transition-colors">
                  Food Donors (Hotels &amp; Caterers)
                </Link>
              </li>
              <li>
                <Link href="/register?role=RECEIVER" className="hover:text-emerald-400 transition-colors">
                  Food Receivers (NGOs &amp; Shelters)
                </Link>
              </li>
              <li>
                <Link href="/register?role=DELIVERY_PARTNER" className="hover:text-emerald-400 transition-colors">
                  Volunteers &amp; Delivery Partners
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-emerald-400 transition-colors">
                  Administrative Portal
                </Link>
              </li>
              <li>
                <Link href="/#calculator" className="hover:text-emerald-400 transition-colors">
                  Smart Servings Calculator
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Sustainability & UN SDGs */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-200 mb-4">
              Sustainability Alignment
            </h4>
            <div className="space-y-3 text-xs text-gray-300">
              <div className="flex items-start gap-2 bg-forest-900/60 p-2.5 rounded-lg border border-forest-800">
                <Globe2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">UN SDG 2: Zero Hunger</span>
                  Nutritious surplus meal reallocation prioritizing vulnerable populations.
                </div>
              </div>
              <div className="flex items-start gap-2 bg-forest-900/60 p-2.5 rounded-lg border border-forest-800">
                <Shield className="w-4 h-4 text-lime-accent flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">UN SDG 12.3: Food Waste</span>
                  Targeted prevention of edible food landfill disposal and avoided CO2e.
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: CSR Disclosure & Verification */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-200 mb-4">
              Audit &amp; Verification
            </h4>
            <p className="text-xs text-gray-300 mb-3">
              Every ReServe delivery is authenticated via donor and receiver OTPs. Donors can generate
              tamper-evident CSR Impact Reports with unique verification QR codes.
            </p>
            <Link
              href="/verify/CSR-2026-DEMO-001"
              className="inline-flex items-center gap-1.5 text-xs text-lime-accent hover:underline font-semibold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verify Sample CSR Certificate
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <p>
            &copy; {new Date().getFullYear()} ReServe Surplus Food Rescue Platform. B.Tech CSE AI &amp; Full-Stack Capstone Project.
          </p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> in Bengaluru, Karnataka
          </p>
        </div>
      </div>
    </footer>
  );
}
