"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sliders,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Sparkles,
  Info,
} from "lucide-react";

export default function AdminSettingsPage() {
  const [weights, setWeights] = useState({
    needGap: 0.25,
    vulnerability: 0.2,
    hungerUrgency: 0.2,
    proximity: 0.15,
    reliability: 0.1,
    recentAllocationPenalty: 0.1,
  });

  const [impactFactors, setImpactFactors] = useState({
    roomTempHours: 2,
    hotHeldHours: 4,
    refrigeratedHours: 24,
    citySpeedKmH: 20,
    handlingBufferMinutes: 15,
    co2ePerKgFood: 2.5,
    minMealsAllocation: 10,
    maxReceiversPerDonation: 4,
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.weights) setWeights(data.weights);
          if (data.impactFactors) setImpactFactors(data.impactFactors);
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedSuccess(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weights, impactFactors }),
      });

      if (!res.ok) {
        throw new Error("Failed to persist updated algorithm settings");
      }

      setSavedSuccess(true);
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setWeights({
      needGap: 0.25,
      vulnerability: 0.2,
      hungerUrgency: 0.2,
      proximity: 0.15,
      reliability: 0.1,
      recentAllocationPenalty: 0.1,
    });
    setImpactFactors({
      roomTempHours: 2,
      hotHeldHours: 4,
      refrigeratedHours: 24,
      citySpeedKmH: 20,
      handlingBufferMinutes: 15,
      co2ePerKgFood: 2.5,
      minMealsAllocation: 10,
      maxReceiversPerDonation: 4,
    });
    setSavedSuccess(false);
  };

  return (
    <div className="min-h-screen bg-bg-subtle py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Overview
        </Link>

        {/* Title Bar */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Mathematical Calibration
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Engine Configuration</span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Algorithm Settings &amp; Weight Tuning
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Live configuration for ReServe&apos;s intelligent matching formula, thermal decay windows, and carbon factors.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            className="text-xs gap-1.5 border-gray-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </Button>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3.5 rounded-xl">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Algorithm weights and parameters successfully updated and logged to AuditLog!</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Priority Score Weights */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold">
                    1. Priority Matching Score Weights
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Linear factors between 0 and 1 used to rank eligible shelters.
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="font-mono text-xs">
                  Sum: 1.0 (Fairness Deducted)
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Label>Need Gap Weight</Label>
                    <span className="font-mono font-bold text-forest-950">{weights.needGap}</span>
                  </div>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={weights.needGap}
                    onChange={(e) => setWeights({ ...weights, needGap: Number(e.target.value) })}
                    className="text-xs"
                  />
                  <p className="text-[10px] text-ink-muted">Weight given to unserved meals today.</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Label>Vulnerability Weight</Label>
                    <span className="font-mono font-bold text-forest-950">{weights.vulnerability}</span>
                  </div>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={weights.vulnerability}
                    onChange={(e) => setWeights({ ...weights, vulnerability: Number(e.target.value) })}
                    className="text-xs"
                  />
                  <p className="text-[10px] text-ink-muted">Children and elderly demographic factor.</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Label>Hunger Urgency Weight</Label>
                    <span className="font-mono font-bold text-forest-950">{weights.hungerUrgency}</span>
                  </div>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={weights.hungerUrgency}
                    onChange={(e) => setWeights({ ...weights, hungerUrgency: Number(e.target.value) })}
                    className="text-xs"
                  />
                  <p className="text-[10px] text-ink-muted">Meal window proximity (lunch/dinner).</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Label>Proximity Weight</Label>
                    <span className="font-mono font-bold text-forest-950">{weights.proximity}</span>
                  </div>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={weights.proximity}
                    onChange={(e) => setWeights({ ...weights, proximity: Number(e.target.value) })}
                    className="text-xs"
                  />
                  <p className="text-[10px] text-ink-muted">Closeness in km to ensure minimal transit decay.</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Label>Historical Reliability</Label>
                    <span className="font-mono font-bold text-forest-950">{weights.reliability}</span>
                  </div>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={weights.reliability}
                    onChange={(e) => setWeights({ ...weights, reliability: Number(e.target.value) })}
                    className="text-xs"
                  />
                  <p className="text-[10px] text-ink-muted">Track record of timely OTP receipt.</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <Label className="text-red-700">Recent Allocation Penalty</Label>
                    <span className="font-mono font-bold text-red-600">-{weights.recentAllocationPenalty}</span>
                  </div>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={weights.recentAllocationPenalty}
                    onChange={(e) =>
                      setWeights({ ...weights, recentAllocationPenalty: Number(e.target.value) })
                    }
                    className="text-xs"
                  />
                  <p className="text-[10px] text-ink-muted">Deduction if shelter received food in past 24h.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Thermal Storage & Safety Windows */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">
                2. Thermal Holding Safe Windows (Hours)
              </CardTitle>
              <CardDescription className="text-xs">
                Time limits before unconsumed food must be diverted to composting.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label>Room Temperature (Hours)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="6"
                    value={impactFactors.roomTempHours}
                    onChange={(e) =>
                      setImpactFactors({ ...impactFactors, roomTempHours: Number(e.target.value) })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Hot-Held Bain-Marie (Hours)</Label>
                  <Input
                    type="number"
                    min="2"
                    max="8"
                    value={impactFactors.hotHeldHours}
                    onChange={(e) =>
                      setImpactFactors({ ...impactFactors, hotHeldHours: Number(e.target.value) })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Refrigerated Cold-Chain (Hours)</Label>
                  <Input
                    type="number"
                    min="12"
                    max="48"
                    value={impactFactors.refrigeratedHours}
                    onChange={(e) =>
                      setImpactFactors({ ...impactFactors, refrigeratedHours: Number(e.target.value) })
                    }
                    className="text-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logistics & Environmental Factors */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">
                3. Logistics, Buffer &amp; Environmental Factors
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label>City Transit Speed (km/h)</Label>
                  <Input
                    type="number"
                    value={impactFactors.citySpeedKmH}
                    onChange={(e) =>
                      setImpactFactors({ ...impactFactors, citySpeedKmH: Number(e.target.value) })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Handling Buffer (Minutes)</Label>
                  <Input
                    type="number"
                    value={impactFactors.handlingBufferMinutes}
                    onChange={(e) =>
                      setImpactFactors({
                        ...impactFactors,
                        handlingBufferMinutes: Number(e.target.value),
                      })
                    }
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label>CO2e Factor (kg CO2e / kg food)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={impactFactors.co2ePerKgFood}
                    onChange={(e) =>
                      setImpactFactors({ ...impactFactors, co2ePerKgFood: Number(e.target.value) })
                    }
                    className="text-xs"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <Button
                type="submit"
                variant="emerald"
                disabled={saving}
                className="w-full gap-2 font-bold shadow-md"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Persisting Settings...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save &amp; Apply Algorithm Tuning
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>
    </div>
  );
}
