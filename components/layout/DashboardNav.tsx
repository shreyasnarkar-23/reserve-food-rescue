"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  UtensilsCrossed,
  LogOut,
  Bell,
  User,
  LayoutDashboard,
  PlusCircle,
  FileText,
  Inbox,
  History,
  Navigation,
  Trophy,
  ShieldAlert,
  Settings,
  Sliders,
  BarChart3,
  CheckSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardNavProps {
  role: "DONOR" | "RECEIVER" | "DELIVERY_PARTNER" | "ADMIN";
  userName: string;
  organizationName?: string;
}

export function DashboardNav({ role, userName, organizationName }: DashboardNavProps) {
  const pathname = usePathname();

  const getLinks = () => {
    switch (role) {
      case "DONOR":
        return [
          { href: "/donor", label: "Dashboard", icon: LayoutDashboard },
          { href: "/donor/donations/new", label: "New Donation", icon: PlusCircle },
          { href: "/donor/reports", label: "CSR Reports", icon: FileText },
        ];
      case "RECEIVER":
        return [
          { href: "/receiver", label: "Dashboard", icon: LayoutDashboard },
          { href: "/receiver/offers", label: "Incoming Offers", icon: Inbox },
          { href: "/receiver/history", label: "History & Feedback", icon: History },
        ];
      case "DELIVERY_PARTNER":
        return [
          { href: "/rider", label: "Dashboard", icon: LayoutDashboard },
          { href: "/rider/jobs", label: "Available Jobs", icon: Navigation },
          { href: "/rider/leaderboard", label: "Leaderboard & Badges", icon: Trophy },
        ];
      case "ADMIN":
        return [
          { href: "/admin", label: "Overview", icon: LayoutDashboard },
          { href: "/admin/verifications", label: "Verifications", icon: CheckSquare },
          { href: "/admin/complaints", label: "Complaints", icon: ShieldAlert },
          { href: "/admin/settings", label: "Algorithm Settings", icon: Sliders },
          { href: "/admin/analytics", label: "Fairness & Analytics", icon: BarChart3 },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-emerald-900/10 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-forest-900 flex items-center justify-center text-lime-accent shadow-sm">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg text-forest-900 leading-tight">
                ReServe
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                {role.replace("_", " ")} PORTAL
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-1 ml-4">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-forest-900 text-white"
                      : "text-ink-secondary hover:text-forest-900 hover:bg-forest-50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right User Bar */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-bold text-forest-950 truncate max-w-[150px]">
              {organizationName || userName}
            </span>
            <span className="text-[10px] text-ink-secondary truncate max-w-[150px]">
              {userName}
            </span>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="p-2 rounded-lg text-ink-secondary hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile nav bar */}
      <div className="md:hidden flex items-center justify-around border-t border-gray-100 bg-white py-2 px-2 overflow-x-auto text-[11px] font-semibold">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-md ${
                isActive ? "text-emerald-700 font-bold" : "text-ink-secondary"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
