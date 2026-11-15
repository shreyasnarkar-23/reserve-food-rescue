"use client";

import React from "react";
import { Sparkles, Info, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function DemoBanner() {
  return (
    <div className="bg-forest-950 text-white text-xs py-2 px-4 border-b border-forest-800">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 bg-lime-accent text-forest-950 font-bold px-2 py-0.5 rounded-full text-[10px] tracking-wide uppercase">
            <Sparkles className="w-3 h-3" /> Demo Mode
          </span>
          <span className="text-gray-300">
            ReServe Academic Prototype (Bengaluru Evaluation) &bull; All roles &amp; seed data pre-configured
          </span>
        </div>
        <div className="flex items-center gap-4 text-gray-300">
          <Link
            href="/login"
            className="hover:text-lime-accent underline text-xs font-medium transition-colors"
          >
            One-Click Demo Logins &rarr;
          </Link>
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-gray-400">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            UN SDG 2 (Zero Hunger) &amp; SDG 12.3 Compliant
          </span>
        </div>
      </div>
    </div>
  );
}
