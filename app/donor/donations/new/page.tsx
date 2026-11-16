"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  UtensilsCrossed,
  Plus,
  Trash2,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Calculator,
  Camera,
  UploadCloud,
} from "lucide-react";
import { calculateServings, FoodCategory, MeasurementUnit } from "@/lib/core/servings";
import { calculateExpiryTimestamp, StorageCondition, formatTimeRemaining } from "@/lib/core/expiry";

interface ItemRow {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  unit: MeasurementUnit;
  dietaryType: "VEGETARIAN" | "NON_VEGETARIAN" | "VEGAN" | "JAIN";
  approxKgPerContainer?: number;
}

export default function NewDonationPage() {
  const router = useRouter();

  // Step 1: Food items
  const [items, setItems] = useState<ItemRow[]>([
    {
      foodName: "Vegetable Biryani",
      category: "RICE_BIRYANI",
      quantity: 15,
      unit: "KILOGRAMS",
      dietaryType: "VEGETARIAN",
    },
    {
      foodName: "Mirchi Ka Salan Gravy",
      category: "DAL_GRAVY",
      quantity: 8,
      unit: "LITRES",
      dietaryType: "VEGETARIAN",
    },
  ]);

  // Step 2: Prep & Storage
  const [cookedAt, setCookedAt] = useState<string>(
    new Date(Date.now() - 30 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [packedAt, setPackedAt] = useState<string>(
    new Date(Date.now() - 15 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [storageCondition, setStorageCondition] = useState<StorageCondition>("HOT_HELD");

  // Step 3: Pickup & Delivery
  const [pickupAddress, setPickupAddress] = useState(
    "37-39, MG Road, Yellappa Garden, Bengaluru"
  );
  const [deliveryPreference, setDeliveryPreference] = useState("VOLUNTEER");

  // Step 4: Mandatory Safety Checklist
  const [checklist, setChecklist] = useState({
    notStale: false,
    notIndividualLeftovers: false,
    hygienicallyStored: false,
    preparationTimeAccurate: false,
    appropriatePackaging: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Photo exceeds the 5MB maximum allowed limit.");
      return;
    }

    setPhotoError(null);
    setPhotoUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "PUBLIC");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload food photograph");
      }

      setPhotoUrl(data.url);
    } catch (err: any) {
      setPhotoError(err.message || "Failed to upload food photograph");
    } finally {
      setPhotoUploading(false);
    }
  };

  // Live calculations
  const servings = calculateServings(items);
  const expiryTimestamp = calculateExpiryTimestamp(new Date(cookedAt), storageCondition);
  const timeRemainingStr = formatTimeRemaining(expiryTimestamp);

  const addItem = () => {
    setItems([
      ...items,
      {
        foodName: "",
        category: "DRY_SABZI",
        quantity: 5,
        unit: "KILOGRAMS",
        dietaryType: "VEGETARIAN",
      },
    ]);
  };

  const removeItem = (idx: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== idx));
  };

  const updateItem = (idx: number, field: keyof ItemRow, value: any) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: value };
    setItems(updated);
  };

  const allSafetyConfirmed =
    checklist.notStale &&
    checklist.notIndividualLeftovers &&
    checklist.hygienicallyStored &&
    checklist.preparationTimeAccurate &&
    checklist.appropriatePackaging;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allSafetyConfirmed) {
      setError("You must certify all 5 mandatory food safety declaration points.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const now = new Date();
      const payload = {
        items,
        cookedAt: new Date(cookedAt).toISOString(),
        packedAt: new Date(packedAt).toISOString(),
        storageCondition,
        pickupAddress,
        pickupLatitude: 12.9754,
        pickupLongitude: 77.6066,
        pickupWindowStart: now.toISOString(),
        pickupWindowEnd: new Date(now.getTime() + 2 * 3600 * 1000).toISOString(),
        deliveryPreference,
        photoUrl: photoUrl || undefined,
      };

      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to post donation");
      }

      router.push(`/donor/donations/${data.donationId}`);
    } catch (err: any) {
      setError(err?.message || "An error occurred");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-subtle py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          href="/donor"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Donor Dashboard
        </Link>

        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Surplus Dispatch Wizard
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Instant AI Matching</span>
            </div>
            <h1 className="text-2xl font-extrabold text-forest-950 mt-1">
              Create Surplus Food Donation
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Specify your food items, prep time, and storage conditions. ReServe will calculate balanced servings and match eligible shelters.
            </p>
          </div>

          <div className="bg-forest-950 text-white p-3 rounded-xl text-center min-w-[140px]">
            <span className="text-[10px] text-emerald-400 block uppercase font-bold tracking-wider">
              Calculated Yield
            </span>
            <span className="text-2xl font-black text-lime-accent">
              {servings.totalMeals}
            </span>
            <span className="text-[10px] text-gray-300 block">Balanced Meals</span>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Food Items */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">1. Food Items &amp; Servings</CardTitle>
                <CardDescription className="text-xs">
                  List items with units. Main carbs &amp; curries are balanced automatically.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItem}
                className="gap-1 text-xs border-emerald-300"
              >
                <Plus className="w-3.5 h-3.5" /> Add Food Item
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-bg-subtle p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center gap-2 text-xs"
                >
                  <div className="flex-1 min-w-[140px]">
                    <Input
                      placeholder="Food name (e.g. Jeera Rice)"
                      value={item.foodName}
                      onChange={(e) => updateItem(idx, "foodName", e.target.value)}
                      required
                      className="h-8 text-xs"
                    />
                  </div>

                  <select
                    value={item.category}
                    onChange={(e) => updateItem(idx, "category", e.target.value as FoodCategory)}
                    className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs"
                  >
                    <option value="RICE_BIRYANI">Rice &amp; Biryani (275g)</option>
                    <option value="DAL_GRAVY">Dal &amp; Gravy (175ml)</option>
                    <option value="ROTI_BREAD">Roti &amp; Bread (3.5 pcs)</option>
                    <option value="DRY_SABZI">Dry Sabzi (125g)</option>
                    <option value="SWEETS">Sweets (1.5 pcs)</option>
                    <option value="SNACKS">Snacks (100g)</option>
                    <option value="PACKAGED">Packaged Food (1 pkt)</option>
                    <option value="FRUITS">Fruits (150g)</option>
                    <option value="OTHER">Other Dish</option>
                  </select>

                  <Input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, "quantity", Number(e.target.value))}
                    required
                    className="h-8 w-20 text-xs text-center"
                  />

                  <select
                    value={item.unit}
                    onChange={(e) => updateItem(idx, "unit", e.target.value as MeasurementUnit)}
                    className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs"
                  >
                    <option value="KILOGRAMS">kg</option>
                    <option value="LITRES">litres</option>
                    <option value="PIECES">pieces</option>
                    <option value="PACKETS">packets</option>
                    <option value="VESSELS">vessels (~5kg)</option>
                    <option value="TRAYS">trays (~3kg)</option>
                  </select>

                  <select
                    value={item.dietaryType}
                    onChange={(e) => updateItem(idx, "dietaryType", e.target.value)}
                    className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs"
                  >
                    <option value="VEGETARIAN">Vegetarian</option>
                    <option value="NON_VEGETARIAN">Non-Veg</option>
                    <option value="VEGAN">Vegan</option>
                    <option value="JAIN">Jain</option>
                  </select>

                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-gray-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}

              <div className="bg-forest-50 p-3 rounded-xl border border-emerald-100 flex items-center justify-between text-xs text-forest-900">
                <span className="font-semibold">
                  Total Weight: {servings.totalWeightKg} kg &bull; Estimated Meals: {servings.totalMeals}
                </span>
                <span className="text-[11px] text-emerald-700">
                  Main Carb: {servings.totalMainServings} | Side Curry: {servings.totalSideServings}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Storage & Expiry Window */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">2. Thermal Storage &amp; Safety Expiry</CardTitle>
              <CardDescription className="text-xs">
                Accurate preparation timestamps prevent bacterial growth during transit.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label>Preparation / Cooked Time</Label>
                  <Input
                    type="datetime-local"
                    value={cookedAt}
                    onChange={(e) => setCookedAt(e.target.value)}
                    required
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label>Packing Time</Label>
                  <Input
                    type="datetime-local"
                    value={packedAt}
                    onChange={(e) => setPackedAt(e.target.value)}
                    required
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label>Thermal Holding Condition</Label>
                  <select
                    value={storageCondition}
                    onChange={(e) => setStorageCondition(e.target.value as StorageCondition)}
                    className="w-full h-10 rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="HOT_HELD">Hot-Held (&gt;60°C, 4h window)</option>
                    <option value="ROOM_TEMPERATURE">Room Temperature (2h window)</option>
                    <option value="REFRIGERATED">Refrigerated (&lt;5°C, 24h window)</option>
                    <option value="DRY_PACKAGED">Dry / Packaged (72h window)</option>
                  </select>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center justify-between text-xs text-amber-900">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>
                    Safe Transit Deadline:{" "}
                    <strong>{expiryTimestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</strong>
                  </span>
                </div>
                <span className="font-bold bg-amber-200/60 px-2 py-0.5 rounded text-[11px]">
                  {timeRemainingStr}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Pickup & Delivery Preference */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">3. Logistics &amp; Pickup Location</CardTitle>
              <CardDescription className="text-xs">
                Specify pickup point and logistics fulfillment method.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Pickup Address (Bengaluru)</Label>
                  <Input
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    required
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Fulfillment Preference</Label>
                  <select
                    value={deliveryPreference}
                    onChange={(e) => setDeliveryPreference(e.target.value)}
                    className="w-full h-10 rounded-lg border border-emerald-900/20 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="VOLUNTEER">ReServe Volunteer Rider Network</option>
                    <option value="NGO_VEHICLE">Receiver NGO Self-Pickup</option>
                    <option value="PAID_RIDER">Donor-Sponsored Hyperlocal Fleet</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Food Photograph Upload */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-700" />
                <CardTitle className="text-base font-bold">4. Food Photograph (Recommended)</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Upload a real-time photo of your prepared food to help shelters verify quality and encourage faster acceptance.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {photoError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{photoError}</span>
                </div>
              )}

              {photoUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-emerald-900/15 bg-forest-950/5 p-2">
                  <div className="relative h-56 w-full rounded-lg overflow-hidden bg-white">
                    <img
                      src={photoUrl}
                      alt="Food preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs px-1">
                    <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Photograph verified &amp; attached
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs text-red-600 hover:text-red-700 border-red-200"
                      onClick={() => setPhotoUrl(null)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-emerald-600 transition-colors">
                  <input
                    type="file"
                    id="food-photo-input"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handlePhotoUpload}
                    disabled={photoUploading}
                  />
                  <label
                    htmlFor="food-photo-input"
                    className="cursor-pointer flex flex-col items-center space-y-2"
                  >
                    {photoUploading ? (
                      <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                    ) : (
                      <UploadCloud className="w-8 h-8 text-emerald-700" />
                    )}
                    <div className="text-xs text-ink-primary font-semibold">
                      {photoUploading ? "Uploading photograph to storage..." : "Click to upload food photograph"}
                    </div>
                    <p className="text-[11px] text-ink-secondary">
                      Supports JPEG, PNG, WEBP up to 5 MB
                    </p>
                  </label>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section 5: Mandatory 5-Point Food Safety Checklist */}
          <Card className="border-emerald-300 bg-white">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <CardTitle className="text-base font-bold">
                  5. Mandatory FSSAI Food Safety Declaration
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                All 5 points must be certified by the donor before submission.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-2 text-xs">
              <label className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-forest-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.notStale}
                  onChange={(e) => setChecklist({ ...checklist, notStale: e.target.checked })}
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-medium text-ink-primary">
                  I certify this food is freshly prepared, wholesome, and not stale.
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-forest-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.notIndividualLeftovers}
                  onChange={(e) =>
                    setChecklist({ ...checklist, notIndividualLeftovers: e.target.checked })
                  }
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-medium text-ink-primary">
                  Food is surplus from bulk kitchen prep/buffet lines, never leftovers from individual dining plates.
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-forest-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.hygienicallyStored}
                  onChange={(e) =>
                    setChecklist({ ...checklist, hygienicallyStored: e.target.checked })
                  }
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-medium text-ink-primary">
                  Food has been hygienically covered in clean, food-grade storage containers.
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-forest-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.preparationTimeAccurate}
                  onChange={(e) =>
                    setChecklist({ ...checklist, preparationTimeAccurate: e.target.checked })
                  }
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-medium text-ink-primary">
                  The stated cooking and packing times are accurate and truthful.
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-forest-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.appropriatePackaging}
                  onChange={(e) =>
                    setChecklist({ ...checklist, appropriatePackaging: e.target.checked })
                  }
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="font-medium text-ink-primary">
                  Packaging is secure and spill-resistant for transit to receiver facilities.
                </span>
              </label>
            </CardContent>
            <CardFooter className="pt-2">
              <Button
                type="submit"
                variant="emerald"
                size="lg"
                className="w-full gap-2 font-bold shadow-md"
                disabled={loading || !allSafetyConfirmed}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Running Intelligent Matching Engine...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Publish Donation &amp; Run Matching
                    <ArrowRight className="w-4 h-4" />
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
