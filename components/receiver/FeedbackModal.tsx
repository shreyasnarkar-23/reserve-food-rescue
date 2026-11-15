"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Star, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface FeedbackModalProps {
  deliveryId: string;
  expectedMeals: number;
}

export function FeedbackModal({ deliveryId, expectedMeals }: FeedbackModalProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [actualMeals, setActualMeals] = useState(expectedMeals);
  const [comments, setComments] = useState("");
  const [spoiledFood, setSpoiledFood] = useState(false);
  const [shortQuantity, setShortQuantity] = useState(false);
  const [lateDelivery, setLateDelivery] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/delivery/${deliveryId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actualMealsServed: Number(actualMeals),
          foodQualityRating: Number(rating),
          spoiledFoodIssue: spoiledFood,
          shortQuantityIssue: shortQuantity,
          lateDeliveryIssue: lateDelivery,
          comments,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit feedback");
      }

      setIsOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Error submitting feedback");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        variant="emerald"
        size="sm"
        className="h-7 text-xs"
        onClick={() => setIsOpen(true)}
      >
        Confirm Meals Served
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="max-w-md w-full bg-white p-6 rounded-2xl shadow-xl space-y-4">
        <div>
          <h3 className="font-bold text-base text-forest-950">Confirm Meals &amp; Quality</h3>
          <p className="text-xs text-ink-secondary">
            Provide feedback for this rescue delivery to update reliability scores.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-forest-950 block mb-1">
              Food Quality Rating (1 to 5 Stars)
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className={`p-1 rounded transition-colors ${
                    rating >= star ? "text-amber-500" : "text-gray-300"
                  }`}
                >
                  <Star className="w-6 h-6 fill-current" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold text-forest-950 block mb-1">
              Actual Meals Served
            </label>
            <input
              type="number"
              min="1"
              value={actualMeals}
              onChange={(e) => setActualMeals(Number(e.target.value))}
              className="w-full px-3 py-2 border rounded-lg text-xs"
              required
            />
            <span className="text-[11px] text-ink-secondary">
              Estimated by donor: {expectedMeals} meals
            </span>
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="font-semibold text-forest-950 block mb-1">Any Issues?</span>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={spoiledFood}
                onChange={(e) => setSpoiledFood(e.target.checked)}
                className="rounded text-emerald-600"
              />
              <span>Spoiled or cold food</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shortQuantity}
                onChange={(e) => setShortQuantity(e.target.checked)}
                className="rounded text-emerald-600"
              />
              <span>Less quantity than stated</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={lateDelivery}
                onChange={(e) => setLateDelivery(e.target.checked)}
                className="rounded text-emerald-600"
              />
              <span>Late or delayed delivery</span>
            </label>
          </div>

          <div>
            <label className="font-semibold text-forest-950 block mb-1">
              Comments or Beneficiary Note
            </label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="e.g. Delicious hot meals, fed 45 children at evening dinner."
              className="w-full px-3 py-2 border rounded-lg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="emerald"
              size="sm"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> Submitting...
                </>
              ) : (
                "Submit Feedback"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
