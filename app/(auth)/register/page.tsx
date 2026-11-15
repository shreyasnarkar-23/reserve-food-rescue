"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { UtensilsCrossed, Building2, Heart, Bike, ArrowRight, Loader2, AlertCircle } from "lucide-react";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") || "DONOR";

  const [role, setRole] = useState<"DONOR" | "RECEIVER" | "DELIVERY_PARTNER">(
    initialRole === "RECEIVER" ? "RECEIVER" : initialRole === "DELIVERY_PARTNER" ? "DELIVERY_PARTNER" : "DONOR"
  );

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  // Donor fields
  const [organizationName, setOrganizationName] = useState("");
  const [organizationType, setOrganizationType] = useState("Restaurant");
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");
  const [fssaiLicense, setFssaiLicense] = useState("");
  const [csrContactEmail, setCsrContactEmail] = useState("");

  // Receiver fields
  const [headcount, setHeadcount] = useState(40);
  const [adultsCount, setAdultsCount] = useState(20);
  const [childrenCount, setChildrenCount] = useState(15);
  const [elderlyCount, setElderlyCount] = useState(5);
  const [dietaryConstraint, setDietaryConstraint] = useState("VEGETARIAN");
  const [storageCapacityKg, setStorageCapacityKg] = useState(50);
  const [acceptingHoursStart, setAcceptingHoursStart] = useState("08:00");
  const [acceptingHoursEnd, setAcceptingHoursEnd] = useState("21:00");
  const [canAcceptAtNight, setCanAcceptAtNight] = useState(false);
  const [hasOwnVehicle, setHasOwnVehicle] = useState(false);

  // Rider fields
  const [partnerType, setPartnerType] = useState("VOLUNTEER");
  const [vehicleType, setVehicleType] = useState("BIKE");
  const [maxCapacityKg, setMaxCapacityKg] = useState(20);
  const [serviceRadiusKm, setServiceRadiusKm] = useState(15);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload: any = {
        role,
        email,
        password,
        name,
        phone,
        address: address || "Bengaluru, Karnataka",
        latitude: 12.9716,
        longitude: 77.5946,
      };

      if (role === "DONOR") {
        payload.organizationName = organizationName || name;
        payload.organizationType = organizationType;
        payload.contactPerson = contactPerson || name;
        payload.fssaiLicense = fssaiLicense;
        payload.csrContactEmail = csrContactEmail;
      } else if (role === "RECEIVER") {
        payload.organizationName = organizationName || name;
        payload.organizationType = organizationType;
        payload.contactPerson = contactPerson || name;
        payload.headcount = headcount;
        payload.adultsCount = adultsCount;
        payload.childrenCount = childrenCount;
        payload.elderlyCount = elderlyCount;
        payload.dietaryConstraint = dietaryConstraint;
        payload.storageCapacityKg = storageCapacityKg;
        payload.acceptingHoursStart = acceptingHoursStart;
        payload.acceptingHoursEnd = acceptingHoursEnd;
        payload.canAcceptAtNight = canAcceptAtNight;
        payload.hasOwnVehicle = hasOwnVehicle;
      } else if (role === "DELIVERY_PARTNER") {
        payload.partnerType = partnerType;
        payload.vehicleType = vehicleType;
        payload.maxCapacityKg = maxCapacityKg;
        payload.serviceRadiusKm = serviceRadiusKm;
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to register account");
      }

      router.push("/login");
    } catch (err: any) {
      setError(err?.message || "An error occurred");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl">
      {/* Role Selector Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-gray-200/60 p-1.5 rounded-2xl mb-6">
        <button
          type="button"
          onClick={() => setRole("DONOR")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            role === "DONOR"
              ? "bg-forest-900 text-white shadow"
              : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Food Donor</span>
        </button>
        <button
          type="button"
          onClick={() => setRole("RECEIVER")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            role === "RECEIVER"
              ? "bg-emerald-600 text-white shadow"
              : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Shelter / NGO</span>
        </button>
        <button
          type="button"
          onClick={() => setRole("DELIVERY_PARTNER")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            role === "DELIVERY_PARTNER"
              ? "bg-lime-500 text-forest-950 shadow"
              : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          <Bike className="w-4 h-4" />
          <span>Rider / Volunteer</span>
        </button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">
            {role === "DONOR" && "Food Donor Registration"}
            {role === "RECEIVER" && "Receiver Shelter & NGO Onboarding"}
            {role === "DELIVERY_PARTNER" && "Volunteer / Delivery Partner Onboarding"}
          </CardTitle>
          <CardDescription className="text-xs">
            Fill in your organization details to configure matching and safety limits.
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

            {/* Common Credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="name">Full Name / Lead</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g. Vikram Sharma"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98450 12345"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="email">Work Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="partner@organization.org"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  required
                />
              </div>
            </div>

            {/* Role Specific: DONOR */}
            {role === "DONOR" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="orgName">Organization Name</Label>
                    <Input
                      id="orgName"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="The Oberoi Bengaluru"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="orgType">Organization Type</Label>
                    <select
                      id="orgType"
                      value={organizationType}
                      onChange={(e) => setOrganizationType(e.target.value)}
                      className="w-full h-10 rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Hotel">Hotel</option>
                      <option value="Restaurant">Restaurant</option>
                      <option value="Caterer">Catering Service</option>
                      <option value="Wedding hall">Wedding Hall</option>
                      <option value="Canteen">Canteen</option>
                      <option value="Hostel mess">Hostel Mess</option>
                      <option value="Corporate cafeteria">Corporate Cafeteria</option>
                      <option value="Event organizer">Event Organizer</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="address">Pickup Address (Bengaluru)</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="MG Road, Central Bengaluru"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="fssai">FSSAI License (Optional)</Label>
                    <Input
                      id="fssai"
                      value={fssaiLicense}
                      onChange={(e) => setFssaiLicense(e.target.value)}
                      placeholder="14-digit FSSAI number"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="csrEmail">CSR Contact Email (Optional)</Label>
                    <Input
                      id="csrEmail"
                      type="email"
                      value={csrContactEmail}
                      onChange={(e) => setCsrContactEmail(e.target.value)}
                      placeholder="csr@organization.com"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Role Specific: RECEIVER */}
            {role === "RECEIVER" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="orgName">Shelter / Organization Name</Label>
                    <Input
                      id="orgName"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="Sneha Children Home"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="orgType">Organization Type</Label>
                    <select
                      id="orgType"
                      value={organizationType}
                      onChange={(e) => setOrganizationType(e.target.value)}
                      className="w-full h-10 rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Orphanage">Orphanage</option>
                      <option value="Old Age Home">Old Age Home</option>
                      <option value="Shelter">Shelter for Destitute</option>
                      <option value="Community Center">Community Kitchen</option>
                      <option value="Slum Welfare">Slum Welfare NGO</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="address">Drop-off Address</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Koramangala, Bengaluru"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label>Adults</Label>
                    <Input
                      type="number"
                      min="0"
                      value={adultsCount}
                      onChange={(e) => setAdultsCount(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Children</Label>
                    <Input
                      type="number"
                      min="0"
                      value={childrenCount}
                      onChange={(e) => setChildrenCount(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Elderly</Label>
                    <Input
                      type="number"
                      min="0"
                      value={elderlyCount}
                      onChange={(e) => setElderlyCount(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Dietary Preference</Label>
                    <select
                      value={dietaryConstraint}
                      onChange={(e) => setDietaryConstraint(e.target.value)}
                      className="w-full h-10 rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="VEGETARIAN">Vegetarian Only</option>
                      <option value="NON_VEGETARIAN">Any (Non-Veg &amp; Veg)</option>
                      <option value="VEGAN">Vegan Only</option>
                      <option value="JAIN">Jain Strict</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Storage Capacity (kg)</Label>
                    <Input
                      type="number"
                      min="5"
                      value={storageCapacityKg}
                      onChange={(e) => setStorageCapacityKg(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 pt-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canAcceptAtNight}
                      onChange={(e) => setCanAcceptAtNight(e.target.checked)}
                      className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Can accept donations at night</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasOwnVehicle}
                      onChange={(e) => setHasOwnVehicle(e.target.checked)}
                      className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Has own vehicle for self-pickup</span>
                  </label>
                </div>
              </>
            )}

            {/* Role Specific: RIDER */}
            {role === "DELIVERY_PARTNER" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Partner Type</Label>
                    <select
                      value={partnerType}
                      onChange={(e) => setPartnerType(e.target.value)}
                      className="w-full h-10 rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="VOLUNTEER">Volunteer Rider</option>
                      <option value="NGO_DRIVER">NGO Fleet Driver</option>
                      <option value="PAID_RIDER">Paid Logistics Partner</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Vehicle Type</Label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full h-10 rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="BIKE">Two-Wheeler (Bike / Scooter)</option>
                      <option value="CAR">Car / SUV</option>
                      <option value="VAN">Van / Commercial Carrier</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Max Payload (kg)</Label>
                    <Input
                      type="number"
                      min="5"
                      value={maxCapacityKg}
                      onChange={(e) => setMaxCapacityKg(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Service Radius (km)</Label>
                    <Input
                      type="number"
                      min="1"
                      value={serviceRadiusKm}
                      onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
                    />
                  </div>
                </div>
              </>
            )}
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
                  Registering Profile...
                </>
              ) : (
                <>
                  Complete Registration
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>

            <div className="text-center text-xs text-ink-secondary">
              Already registered?{" "}
              <Link href="/login" className="font-bold text-emerald-700 hover:underline">
                Sign in here
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-forest-50/50 via-bg-subtle to-white flex flex-col justify-center items-center">
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 group mb-3">
          <div className="w-10 h-10 rounded-xl bg-forest-900 flex items-center justify-center text-lime-accent shadow-sm group-hover:scale-105 transition-transform">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-forest-900">
            ReServe
          </span>
        </Link>
        <h1 className="text-2xl font-bold text-forest-950">Join the Rescue Network</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Create your verified organization profile to rescue or receive surplus food.
        </p>
      </div>

      <Suspense fallback={<div className="text-xs text-ink-secondary">Loading registration form...</div>}>
        <RegisterContent />
      </Suspense>
    </div>
  );
}
