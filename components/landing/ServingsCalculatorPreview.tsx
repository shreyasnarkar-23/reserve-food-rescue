"use client";

import React, { useState } from "react";
import { calculateServings, FoodCategory, MeasurementUnit } from "@/lib/core/servings";
import { Button } from "@/components/ui/button";
import { Calculator, Plus, Trash2, Info, Users, Sparkles } from "lucide-react";

interface ItemRow {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  unit: MeasurementUnit;
  approxKgPerContainer?: number;
}

export function ServingsCalculatorPreview() {
  const [items, setItems] = useState<ItemRow[]>([
    {
      foodName: "Vegetable Pulao",
      category: "RICE_BIRYANI",
      quantity: 11,
      unit: "KILOGRAMS",
    },
    {
      foodName: "Mixed Dal Curry",
      category: "DAL_GRAVY",
      quantity: 7,
      unit: "LITRES",
    },
    {
      foodName: "Phulka Rotis",
      category: "ROTI_BREAD",
      quantity: 70,
      unit: "PIECES",
    },
  ]);

  const result = calculateServings(items);

  const addItem = () => {
    setItems([
      ...items,
      {
        foodName: "Gulab Jamun",
        category: "SWEETS",
        quantity: 30,
        unit: "PIECES",
      },
    ]);
  };

  const removeItem = (idx: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== idx));
  };

  const updateItem = (idx: number, field: keyof ItemRow, val: any) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: val };
    setItems(updated);
  };

  return (
    <section id="calculator" className="py-20 bg-white border-b border-emerald-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 bg-lime-100 text-forest-950 px-3 py-1 rounded-full text-xs font-bold mb-3">
            <Calculator className="w-3.5 h-3.5" />
            Interactive Core Engine
          </div>
          <h2 className="text-3xl font-extrabold text-forest-950 sm:text-4xl">
            Surplus Food Servings Calculator
          </h2>
          <p className="mt-3 text-sm text-ink-secondary">
            Test ReServe&apos;s pure estimation engine. It normalizes distinct culinary categories,
            pairs main carbs with protein curries, and estimates real-world meal yield.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Items table */}
          <div className="lg:col-span-7 bg-bg-subtle p-6 rounded-2xl border border-emerald-900/10 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-forest-950 uppercase tracking-wide">
                Configured Food Items
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={addItem}
                className="gap-1 text-xs border-emerald-300"
              >
                <Plus className="w-3.5 h-3.5" /> Add Food Item
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white p-3.5 rounded-xl border border-gray-200 flex flex-wrap items-center gap-3 text-xs"
                >
                  <input
                    type="text"
                    value={item.foodName}
                    onChange={(e) => updateItem(idx, "foodName", e.target.value)}
                    className="flex-1 min-w-[120px] font-medium border-b border-gray-200 pb-1 focus:border-emerald-600 focus:outline-none"
                    placeholder="Food name"
                  />

                  <select
                    value={item.category}
                    onChange={(e) => updateItem(idx, "category", e.target.value as FoodCategory)}
                    className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="RICE_BIRYANI">Rice &amp; Biryani (275g)</option>
                    <option value="DAL_GRAVY">Dal &amp; Gravy (175ml)</option>
                    <option value="ROTI_BREAD">Roti &amp; Bread (3.5 pcs)</option>
                    <option value="DRY_SABZI">Dry Sabzi (125g)</option>
                    <option value="SWEETS">Sweets (1.5 pcs)</option>
                    <option value="SNACKS">Snacks (100g)</option>
                    <option value="PACKAGED">Packaged Food (1 pkt)</option>
                    <option value="FRUITS">Fruits (150g)</option>
                    <option value="OTHER">Other Prep</option>
                  </select>

                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, "quantity", Number(e.target.value))}
                    className="w-16 border border-gray-200 rounded px-2 py-1 text-xs text-center focus:ring-1 focus:ring-emerald-500"
                  />

                  <select
                    value={item.unit}
                    onChange={(e) => updateItem(idx, "unit", e.target.value as MeasurementUnit)}
                    className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="KILOGRAMS">kg</option>
                    <option value="LITRES">litres</option>
                    <option value="PIECES">pieces</option>
                    <option value="PACKETS">packets</option>
                    <option value="VESSELS">vessels (~5kg)</option>
                    <option value="TRAYS">trays (~3kg)</option>
                  </select>

                  {items.length > 1 && (
                    <button
                      onClick={() => removeItem(idx)}
                      className="text-gray-400 hover:text-red-500 p-1"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <p className="text-[11px] text-ink-muted flex items-center gap-1 pt-1">
              <Info className="w-3.5 h-3.5 text-emerald-600" />
              Adjusting quantities updates the balanced nutritional yields in real time.
            </p>
          </div>

          {/* Right Summary: Calculations breakdown */}
          <div className="lg:col-span-5 bg-forest-950 text-white p-6 rounded-2xl shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-forest-800 pb-3">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
                Real-Time Yield Estimate
              </span>
              <span className="text-xs bg-forest-800 text-lime-accent px-2 py-0.5 rounded font-mono">
                {result.totalWeightKg} kg Total
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-forest-900/80 p-4 rounded-xl border border-forest-800">
                <span className="text-xs text-gray-400 block mb-1">Balanced Full Meals</span>
                <span className="text-3xl font-extrabold text-lime-accent">
                  {result.totalMeals}
                </span>
                <span className="text-[11px] text-gray-300 block mt-1">
                  Main + Side balanced
                </span>
              </div>
              <div className="bg-forest-900/80 p-4 rounded-xl border border-forest-800">
                <span className="text-xs text-gray-400 block mb-1">Children Portions</span>
                <span className="text-3xl font-extrabold text-emerald-400">
                  {result.estimatedChildrenServings}
                </span>
                <span className="text-[11px] text-gray-300 block mt-1">
                  0.6x factor applied
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-forest-800 pt-4 text-xs text-gray-300">
              <div className="flex justify-between">
                <span>Total Main Carb Servings:</span>
                <span className="font-semibold text-white">{result.totalMainServings}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Side Curry / Veggie Servings:</span>
                <span className="font-semibold text-white">{result.totalSideServings}</span>
              </div>
              <div className="flex justify-between">
                <span>Standalone Snack / Dessert Servings:</span>
                <span className="font-semibold text-white">{result.totalStandaloneServings}</span>
              </div>
            </div>

            <div className="bg-forest-900/40 p-3 rounded-lg border border-forest-800/80 text-[11px] text-gray-400 space-y-1">
              <span className="font-semibold text-gray-200 block">Calculation Logic:</span>
              <p>&bull; Balanced meal = min(main carb servings, side protein/curry servings)</p>
              <p>&bull; 1 ml culinary volume assumed ~ 1 gram for density calibration</p>
              <p>&bull; Estimates provide safe nutritional baselines for shelter allocation</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
