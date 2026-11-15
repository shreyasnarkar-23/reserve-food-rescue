"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KeyRound, CheckCircle2, Loader2, AlertCircle, Sparkles, Camera } from "lucide-react";

interface RiderTripActionProps {
  deliveryId: string;
  currentStatus: string;
  donorExpectedOtp: string;
  receiverExpectedOtp: string;
}

export function RiderTripAction({
  deliveryId,
  currentStatus,
  donorExpectedOtp,
  receiverExpectedOtp,
}: RiderTripActionProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [otpInput, setOtpInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isPickupStep = status === "ASSIGNED" || status === "EN_ROUTE_TO_PICKUP";
  const isDropoffStep = status === "PICKED_UP" || status === "EN_ROUTE_TO_DROP";

  const handleVerifyOtp = async (step: "PICKUP" | "DROPOFF") => {
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/delivery/${deliveryId}/otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step, otp: otpInput }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to authenticate OTP");
      }

      if (step === "PICKUP") {
        setStatus("PICKED_UP");
        setSuccessMsg("Pickup verified! Food is now in transit to the shelter.");
        setOtpInput("");
      } else if (step === "DROPOFF") {
        setStatus("DELIVERED");
        setSuccessMsg("Delivery authenticated successfully! +50 Hero Points earned!");
        setOtpInput("");
      }

      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Invalid OTP code");
    } finally {
      setLoading(false);
    }
  };

  if (status === "DELIVERED") {
    return (
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center justify-between text-xs text-emerald-900">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span className="font-bold">
            Delivery Completed &amp; Verified via Dual OTP Handshake!
          </span>
        </div>
        <span className="font-mono font-bold bg-emerald-200/60 px-2.5 py-1 rounded">
          +50 Points Awarded
        </span>
      </div>
    );
  }

  return (
    <div className="bg-bg-subtle p-5 rounded-2xl border border-emerald-900/10 space-y-4 text-xs">
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-lg">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {isPickupStep && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-forest-950 flex items-center gap-1.5 text-sm">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              Step 1: Authenticate Food Pickup from Donor
            </span>
            <span className="text-[10px] text-ink-muted">
              Demo OTP Hint: <strong className="text-emerald-700">{donorExpectedOtp}</strong>
            </span>
          </div>
          <p className="text-ink-secondary text-[11px]">
            Inspect container seals and temperature. Enter the 4-digit Pickup OTP shown on the donor&apos;s screen:
          </p>
          <div className="flex items-center gap-2 max-w-sm">
            <Input
              type="text"
              maxLength={4}
              placeholder="4-digit OTP"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              className="text-center font-mono tracking-widest font-bold text-sm h-10"
            />
            <Button
              variant="emerald"
              onClick={() => handleVerifyOtp("PICKUP")}
              disabled={loading || otpInput.length < 4}
              className="h-10 px-4 font-bold"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Pickup"}
            </Button>
          </div>
        </div>
      )}

      {isDropoffStep && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-forest-950 flex items-center gap-1.5 text-sm">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              Step 2: Authenticate Delivery Handover to Shelter
            </span>
            <span className="text-[10px] text-ink-muted">
              Demo OTP Hint: <strong className="text-emerald-700">{receiverExpectedOtp}</strong>
            </span>
          </div>
          <p className="text-ink-secondary text-[11px]">
            Hand over food containers to shelter staff. Enter the 4-digit Drop-off OTP displayed on the receiver&apos;s portal:
          </p>
          <div className="flex items-center gap-2 max-w-sm">
            <Input
              type="text"
              maxLength={4}
              placeholder="4-digit OTP"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              className="text-center font-mono tracking-widest font-bold text-sm h-10"
            />
            <Button
              variant="emerald"
              onClick={() => handleVerifyOtp("DROPOFF")}
              disabled={loading || otpInput.length < 4}
              className="h-10 px-4 font-bold"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Delivery"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
