"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  UtensilsCrossed,
  HeartHandshake,
  Menu,
  X,
  Shield,
  BarChart3,
  Sparkles,
  UserCheck,
} from "lucide-react";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === "/";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-900/10 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center text-lime-accent shadow-sm group-hover:scale-105 transition-transform">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight text-forest-900 flex items-center gap-1">
              ReServe
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-ink-secondary">
              Surplus Food Rescue
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-primary">
          <Link
            href="/#how-it-works"
            className="hover:text-emerald-600 transition-colors"
          >
            How it Works
          </Link>
          <Link
            href="/#calculator"
            className="hover:text-emerald-600 transition-colors"
          >
            Servings Calculator
          </Link>
          <Link
            href="/#impact"
            className="hover:text-emerald-600 transition-colors"
          >
            Impact
          </Link>
          <Link
            href="/#safety"
            className="hover:text-emerald-600 transition-colors"
          >
            Food Safety
          </Link>
          <Link
            href="/#faq"
            className="hover:text-emerald-600 transition-colors"
          >
            FAQ
          </Link>
        </nav>

        {/* Desktop Action CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-forest-900 font-semibold">
              Sign In
            </Button>
          </Link>
          <Link href="/register?role=RECEIVER">
            <Button variant="outline" size="sm" className="border-emerald-300">
              Find Food
            </Button>
          </Link>
          <Link href="/register?role=DONOR">
            <Button variant="emerald" size="sm" className="gap-1.5 shadow-sm">
              <HeartHandshake className="w-4 h-4" />
              Donate Food
            </Button>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-ink-primary hover:text-emerald-600 focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-emerald-900/10 bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="flex flex-col space-y-2 text-sm font-medium">
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-forest-50"
            >
              How it Works
            </Link>
            <Link
              href="/#calculator"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-forest-50"
            >
              Servings Calculator
            </Link>
            <Link
              href="/#impact"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-forest-50"
            >
              Impact
            </Link>
            <Link
              href="/#safety"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-forest-50"
            >
              Food Safety
            </Link>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full justify-center">
                Sign In / Demo Login
              </Button>
            </Link>
            <Link href="/register?role=DONOR" onClick={() => setMobileOpen(false)}>
              <Button variant="emerald" className="w-full justify-center">
                Donate Food
              </Button>
            </Link>
            <Link href="/register?role=RECEIVER" onClick={() => setMobileOpen(false)}>
              <Button variant="secondary" className="w-full justify-center">
                Register as Receiver
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
