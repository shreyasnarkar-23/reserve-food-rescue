"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { UtensilsCrossed, Sparkles, Building2, Heart, Bike, ShieldCheck, ArrowRight, Loader2, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        router.push("/dashboard-redirect");
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "Failed to sign in");
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPass: string, redirectPath: string) => {
    setError(null);
    setLoading(true);
    setEmail(demoEmail);
    setPassword(demoPass);

    try {
      const res = await signIn("credentials", {
        email: demoEmail,
        password: demoPass,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        router.push(redirectPath);
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "Failed to sign in demo user");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-forest-50/50 via-bg-subtle to-white">
      {/* Brand Header */}
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 group mb-3">
          <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center text-lime-accent shadow-sm group-hover:scale-105 transition-transform">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-forest-900">
            ReServe
          </span>
        </Link>
        <h1 className="text-2xl font-bold text-forest-950">Welcome Back</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Sign in to access your role-specific dashboard &amp; food rescue actions.
        </p>
      </div>

      <div className="w-full max-w-md space-y-6">
        {/* Quick One-Click Demo Mode Logins */}
        <div className="bg-white rounded-2xl p-5 border border-emerald-900/15 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              One-Click Demo Logins
            </span>
            <span className="text-[10px] bg-lime-accent/30 text-forest-950 font-semibold px-2 py-0.5 rounded">
              Evaluation Mode
            </span>
          </div>
          <p className="text-[11px] text-ink-secondary">
            Select any stakeholder persona to immediately experience the platform:
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Donor */}
            <button
              type="button"
              onClick={() => handleDemoLogin("donor@reserve.org", "donor123", "/donor")}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-emerald-600 hover:bg-forest-50/80 transition-all text-left group"
            >
              <div className="w-7 h-7 rounded-lg bg-forest-900 text-lime-accent flex items-center justify-center flex-shrink-0">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-forest-950 block text-[11px] truncate">
                  Food Donor
                </span>
                <span className="text-[10px] text-gray-500">The Oberoi Hotel</span>
              </div>
            </button>

            {/* Receiver */}
            <button
              type="button"
              onClick={() => handleDemoLogin("receiver@reserve.org", "receiver123", "/receiver")}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-emerald-600 hover:bg-forest-50/80 transition-all text-left group"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                <Heart className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-forest-950 block text-[11px] truncate">
                  Receiver NGO
                </span>
                <span className="text-[10px] text-gray-500">Sneha Care Home</span>
              </div>
            </button>

            {/* Rider */}
            <button
              type="button"
              onClick={() => handleDemoLogin("rider@reserve.org", "rider123", "/rider")}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-emerald-600 hover:bg-forest-50/80 transition-all text-left group"
            >
              <div className="w-7 h-7 rounded-lg bg-lime-400 text-forest-950 flex items-center justify-center flex-shrink-0">
                <Bike className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-forest-950 block text-[11px] truncate">
                  Delivery Hero
                </span>
                <span className="text-[10px] text-gray-500">Volunteer Rider</span>
              </div>
            </button>

            {/* Admin */}
            <button
              type="button"
              onClick={() => handleDemoLogin("admin@reserve.org", "admin123", "/admin")}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-emerald-600 hover:bg-forest-50/80 transition-all text-left group"
            >
              <div className="w-7 h-7 rounded-lg bg-forest-950 text-white flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-forest-950 block text-[11px] truncate">
                  Platform Admin
                </span>
                <span className="text-[10px] text-gray-500">Full Governance</span>
              </div>
            </button>
          </div>
        </div>

        {/* Credentials Sign In Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold">Standard Sign In</CardTitle>
            <CardDescription className="text-xs">
              Enter registered email and password credentials
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <span className="text-[11px] text-ink-muted">Demo: donor123</span>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button
                type="submit"
                variant="emerald"
                className="w-full justify-center gap-1.5"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <div className="text-center text-xs text-ink-secondary">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-bold text-emerald-700 hover:underline"
                >
                  Register here
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
