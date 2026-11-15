/**
 * ReServe Impact & Fairness (Gini) Calculations
 */

export interface ImpactConfig {
  co2ePerKgFood: number; // default 2.5 kg CO2e / kg food
  waterLitersPerKgFood?: number; // optional / hidden unless calibrated
}

export const DEFAULT_IMPACT_CONFIG: ImpactConfig = {
  co2ePerKgFood: 2.5,
};

export interface DeliveryImpactRecord {
  id: string;
  confirmedServings?: number | null;
  estimatedServings: number;
  weightKg: number;
}

export interface ImpactSummary {
  mealsDelivered: number;
  foodKgSaved: number;
  co2eAvoidedKg: number;
  co2eAvoidedTonnes: number;
  methodologyNote: string;
  disclaimer: string;
}

/**
 * Calculates aggregate impact metrics from delivery records
 */
export function calculateImpactSummary(
  records: DeliveryImpactRecord[],
  config: ImpactConfig = DEFAULT_IMPACT_CONFIG
): ImpactSummary {
  let mealsDelivered = 0;
  let foodKgSaved = 0;

  for (const record of records) {
    const servings =
      record.confirmedServings !== null &&
      record.confirmedServings !== undefined &&
      record.confirmedServings > 0
        ? record.confirmedServings
        : record.estimatedServings;

    mealsDelivered += servings;
    foodKgSaved += record.weightKg;
  }

  const roundedKg = Math.round(foodKgSaved * 10) / 10;
  const co2eAvoidedKg = Math.round(roundedKg * config.co2ePerKgFood * 10) / 10;
  const co2eAvoidedTonnes = Math.round((co2eAvoidedKg / 1000) * 100) / 100;

  return {
    mealsDelivered: Math.round(mealsDelivered),
    foodKgSaved: roundedKg,
    co2eAvoidedKg,
    co2eAvoidedTonnes,
    methodologyNote: `Computed using ${config.co2ePerKgFood} kg CO2e avoided per 1.0 kg of food rescued from landfill decomposition.`,
    disclaimer:
      "Impact figures are modeled estimates based on FAO emission factors and receiver receipt verification; they do not represent statutory carbon offsets.",
  };
}

/**
 * Computes Gini Coefficient for fairness of food distribution
 * Gini ranges from 0 (perfect equality: everyone gets same amount) to 1 (maximal inequality)
 */
export function calculateGiniCoefficient(values: number[]): number {
  if (!values || values.length <= 1) return 0;

  // Filter non-negative numbers and sort ascending
  const sorted = [...values].filter((v) => v >= 0).sort((a, b) => a - b);
  const n = sorted.length;
  if (n <= 1) return 0;

  const total = sorted.reduce((sum, v) => sum + v, 0);
  if (total === 0) return 0;

  let weightedSum = 0;
  for (let i = 0; i < n; i++) {
    // 1-based index (i + 1)
    weightedSum += (i + 1) * sorted[i];
  }

  // Formula: G = (2 * sum(i * y_i) / (n * sum(y_i))) - ((n + 1) / n)
  const gini = (2 * weightedSum) / (n * total) - (n + 1) / n;
  return Math.max(0, Math.min(1, Math.round(gini * 1000) / 1000));
}
