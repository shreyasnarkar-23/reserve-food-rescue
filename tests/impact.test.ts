import { describe, it, expect } from "vitest";
import {
  calculateImpactSummary,
  calculateGiniCoefficient,
  DEFAULT_IMPACT_CONFIG,
} from "../lib/core/impact";

describe("Impact & Fairness (Gini) Calculations", () => {
  it("calculates meals, food kg, and CO2e avoided accurately", () => {
    const records = [
      {
        id: "del-1",
        confirmedServings: 50,
        estimatedServings: 45,
        weightKg: 20,
      },
      {
        id: "del-2",
        confirmedServings: null, // falls back to estimated
        estimatedServings: 30,
        weightKg: 12,
      },
    ];

    const impact = calculateImpactSummary(records, DEFAULT_IMPACT_CONFIG);
    expect(impact.mealsDelivered).toBe(80);
    expect(impact.foodKgSaved).toBe(32);
    // 32 kg * 2.5 kg CO2e = 80 kg CO2e
    expect(impact.co2eAvoidedKg).toBe(80);
    expect(impact.co2eAvoidedTonnes).toBe(0.08);
  });

  it("calculates Gini coefficient = 0 for perfectly equal distributions", () => {
    const equal = [100, 100, 100, 100];
    const gini = calculateGiniCoefficient(equal);
    expect(gini).toBe(0);
  });

  it("calculates positive Gini coefficient for skewed distributions", () => {
    const unequal = [0, 10, 20, 200];
    const gini = calculateGiniCoefficient(unequal);
    expect(gini).toBeGreaterThan(0.5);
    expect(gini).toBeLessThanOrEqual(1.0);
  });
});
