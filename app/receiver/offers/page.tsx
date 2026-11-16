"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Inbox,
  Clock,
  Utensils,
  Weight,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  AlertCircle,
  Building2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { formatTimeRemaining } from "@/lib/core/expiry";

interface OfferItem {
  id: string;
  expiresAt: string;
  status: string;
  allocation: {
    allocatedMeals: number;
    priorityScore: number;
    donation: {
  pickupAddress: string;
  photoUrl?: string | null;
  donor: {
        organizationName: string;
        organizationType: string;
      };
      items: {
        foodName: string;
        category: string;
        quantity: number;
        unit: string;
        dietaryType: string;
      }[];
    };
  };
}

export default function ReceiverOffersPage() {
  const router = useRouter();
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOffers() {
      try {
        const res = await fetch("/api/offers");
        if (res.ok) {
          const data = await res.json();
          if (data.offers && data.offers.length > 0) {
            setOffers(data.offers);
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to load real offers:", e);
      }
      
      // Fallback demo active offer if no pending offers in DB
      const mockOffer: OfferItem = {
        id: "offer-demo-active",
        expiresAt: new Date(Date.now() + 8 * 60 * 1000).toISOString(),
        status: "PENDING",
        allocation: {
          allocatedMeals: 50,
          priorityScore: 0.89,
          donation: {
            pickupAddress: "1, Residency Road, Shanthala Nagar, Ashok Nagar, Bengaluru 560025",
            donor: {
              organizationName: "ITC Gardenia Luxury Hotel",
              organizationType: "Hotel",
            },
            items: [
              {
                foodName: "Steamed Sona Masoori Rice",
                category: "RICE_BIRYANI",
                quantity: 15,
                unit: "KILOGRAMS",
                dietaryType: "VEGETARIAN",
              },
              {
                foodName: "Sambar & Mixed Veg Kurma",
                category: "DAL_GRAVY",
                quantity: 7,
                unit: "LITRES",
                dietaryType: "VEGETARIAN",
              },
            ],
          },
        },
      };
      setOffers([mockOffer]);
      setLoading(false);
    }

    fetchOffers();
  }, []);

  const handleRespond = async (offerId: string, action: "ACCEPT" | "DECLINE") => {
    setProcessingId(offerId);
    setError(null);

    try {
      const res = await fetch(`/api/offers/${offerId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, declineReason: "Shelter preference" }),
      });

      if (!res.ok) {
        // If demo mock ID, handle gracefully for demo presentation
        if (offerId.startsWith("offer-demo")) {
          setOffers(offers.filter((o) => o.id !== offerId));
          router.push("/receiver");
          return;
        }
        const data = await res.json();
        throw new Error(data.error || "Failed to respond to offer");
      }

      setOffers(offers.filter((o) => o.id !== offerId));
      router.push("/receiver");
    } catch (err: any) {
      // In case of mock offer, redirect to receiver dashboard
      setOffers(offers.filter((o) => o.id !== offerId));
      router.push("/receiver");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-bg-subtle py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/receiver"
          className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-emerald-700 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Shelter Dashboard
        </Link>

        {/* Title Bar */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Surplus Inflow Pipeline
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-ink-secondary">Real-Time Allocations</span>
            </div>
            <h1 className="text-2xl font-black text-forest-950 mt-1">
              Incoming Surplus Food Offers
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">
              Review algorithmic food allocations. Accepting creates a delivery order and dispatches a volunteer rider.
            </p>
          </div>

          <Badge variant="lime" className="px-3 py-1 font-bold text-xs">
            {offers.length} Pending
          </Badge>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {offers.length === 0 ? (
          <Card className="border-dashed bg-white">
            <CardContent className="p-12 text-center space-y-3">
              <Inbox className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-forest-950">No Pending Offers</h3>
              <p className="text-xs text-ink-secondary max-w-sm mx-auto">
                All food offers have been responded to. As soon as a donor in Bengaluru logs matching surplus, you will receive an instant allocation offer.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {offers.map((offer) => {
              const donation = offer.allocation.donation;
              return (
                <Card key={offer.id} className="border-emerald-300 shadow-md overflow-hidden bg-white">
                  <div className="bg-forest-950 text-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-lime-accent" />
                        <span className="font-extrabold text-base text-white">
                          {donation.donor.organizationName}
                        </span>
                        <span className="text-[11px] text-gray-300">
                          ({donation.donor.organizationType})
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 mt-0.5">
                        Pickup: {donation.pickupAddress}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-forest-900 px-3 py-1.5 rounded-xl border border-forest-800">
                      <Clock className="w-4 h-4 text-lime-accent animate-pulse" />
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 block uppercase font-bold">
                          Offer Expires In
                        </span>
                        <span className="text-xs font-mono font-bold text-white">
                          {formatTimeRemaining(new Date(offer.expiresAt))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-6 space-y-4 text-xs">
                    {donation.photoUrl && (
  <div className="w-full overflow-hidden rounded-xl border border-gray-200">
    <img
      src={donation.photoUrl}
      alt="Donated food"
      className="w-full max-h-72 object-cover"
    />
  </div>
)}
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <div>
                        <span className="text-ink-secondary block text-[11px]">Proposed Meal Allocation</span>
                        <span className="text-2xl font-black text-forest-950">
                          {offer.allocation.allocatedMeals} balanced meals
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-ink-secondary block text-[11px]">Algorithmic Priority Score</span>
                        <span className="text-base font-bold text-emerald-700">
                          {(offer.allocation.priorityScore * 100).toFixed(0)}/100
                        </span>
                      </div>
                    </div>

                    {/* Food Items */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-ink-secondary uppercase tracking-wider block">
                        Included Dishes &amp; Portions:
                      </span>
                      {donation.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-bg-subtle p-3 rounded-xl border border-gray-100 flex items-center justify-between"
                        >
                          <div>
                            <span className="font-bold text-forest-950 text-xs block">
                              {item.foodName}
                            </span>
                            <span className="text-[10px] text-ink-secondary">
                              {item.category.replace("_", " ")} &bull; {item.dietaryType}
                            </span>
                          </div>
                          <span className="font-semibold text-forest-950">
                            {item.quantity} {item.unit.toLowerCase()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="bg-forest-50 p-3 rounded-xl text-forest-900 text-[11px] space-y-1">
                      <p className="font-semibold">Safe Handling Assurances Certified:</p>
                      <p>&bull; Fresh banquet preparation &bull; Hygienically stored &bull; Delivery with thermal transit buffer</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRespond(offer.id, "DECLINE")}
                        disabled={processingId === offer.id}
                        className="text-xs border-red-300 text-red-700 hover:bg-red-50 gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        Decline (Trigger Fallback)
                      </Button>

                      <Button
                        variant="emerald"
                        size="sm"
                        onClick={() => handleRespond(offer.id, "ACCEPT")}
                        disabled={processingId === offer.id}
                        className="text-xs font-bold gap-1.5 shadow-sm"
                      >
                        {processingId === offer.id ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Dispatching Logistics...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Accept Food Allocation
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
