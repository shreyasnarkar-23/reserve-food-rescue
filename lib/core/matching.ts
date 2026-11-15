/**
 * ReServe Intelligent Matching & Priority Scoring Engine
 */

export interface MatchingWeights {
  needGap: number; // 0.25
  vulnerability: number; // 0.20
  hungerUrgency: number; // 0.20
  proximity: number; // 0.15
  reliability: number; // 0.10
  recentAllocationPenalty: number; // 0.10
}

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  needGap: 0.25,
  vulnerability: 0.2,
  hungerUrgency: 0.2,
  proximity: 0.15,
  reliability: 0.1,
  recentAllocationPenalty: 0.1,
};

export interface ScoredReceiver {
  receiverId: string;
  name: string;
  organizationType: string;
  headcount: number;
  distanceKm: number;
  priorityScore: number;
  breakdown: {
    needGap: number;
    vulnerability: number;
    hungerUrgency: number;
    proximity: number;
    reliability: number;
    recentAllocationPenalty: number;
  };
  explanation: {
    summary: string;
    highlights: string[];
    donorMessage: string;
  };
}

export interface MatchingCandidateInput {
  id: string;
  name: string;
  organizationType: string;
  headcount: number;
  currentReceivedTodayMeals: number;
  distanceKm: number;
  adultsCount: number;
  childrenCount: number;
  elderlyCount: number;
  daysSinceLastDonation?: number;
  reliabilityScore?: number; // 0 - 1
  mealWindowUrgency?: "HIGH" | "MEDIUM" | "NORMAL"; // meal time approaching
}

/**
 * Calculates priority score and detailed explainability breakdown for a receiver
 */
export function calculatePriorityScore(
  candidate: MatchingCandidateInput,
  weights: MatchingWeights = DEFAULT_MATCHING_WEIGHTS,
  maxServiceRadiusKm: number = 25
): ScoredReceiver {
  // 1. Need Gap (0 to 1): Unmet meal need today relative to headcount
  const targetMealsToday = Math.max(1, candidate.headcount);
  const unmetMeals = Math.max(0, targetMealsToday - candidate.currentReceivedTodayMeals);
  const needGap = Math.min(1, unmetMeals / targetMealsToday);

  // 2. Vulnerability (0 to 1): Percentage of vulnerable population (children + elderly) + org type weight
  const totalPeople = Math.max(
    1,
    candidate.headcount,
    candidate.adultsCount + candidate.childrenCount + candidate.elderlyCount
  );
  const vulnerableCount = candidate.childrenCount + candidate.elderlyCount;
  const demographicVulnerability = Math.min(1, vulnerableCount / totalPeople);

  let orgBonus = 0;
  const orgLower = candidate.organizationType.toLowerCase();
  if (orgLower.includes("orphan") || orgLower.includes("child")) {
    orgBonus = 0.3;
  } else if (orgLower.includes("old age") || orgLower.includes("senior") || orgLower.includes("elder")) {
    orgBonus = 0.25;
  } else if (orgLower.includes("destitute") || orgLower.includes("shelter")) {
    orgBonus = 0.2;
  }
  const vulnerability = Math.min(1, demographicVulnerability * 0.7 + orgBonus);

  // 3. Hunger Urgency (0 to 1): Meal window proximity & hours elapsed
  let hungerUrgency = 0.5;
  if (candidate.mealWindowUrgency === "HIGH") {
    hungerUrgency = 1.0;
  } else if (candidate.mealWindowUrgency === "MEDIUM") {
    hungerUrgency = 0.75;
  } else {
    // Proportional to unserved state
    hungerUrgency = candidate.currentReceivedTodayMeals === 0 ? 0.8 : 0.4;
  }

  // 4. Proximity (0 to 1): Inversely proportional to distance
  // Closer receivers score higher to ensure fresher food & lower carbon footprint
  const proximity = Math.max(0, 1 - candidate.distanceKm / maxServiceRadiusKm);

  // 5. Reliability (0 to 1): History of successful acceptance, OTP validation & feedback
  const reliability = candidate.reliabilityScore !== undefined ? candidate.reliabilityScore : 0.9;

  // 6. Recent Allocation Penalty (0 to 1): Fairness factor
  // If receiver received food very recently (e.g. today or yesterday), apply penalty
  // If daysSinceLastDonation is high (e.g. 5+ days), penalty is 0
  const daysSince = candidate.daysSinceLastDonation !== undefined ? candidate.daysSinceLastDonation : 7;
  let recentAllocationPenalty = 0;
  if (daysSince === 0) {
    recentAllocationPenalty = 1.0; // Received food earlier today
  } else if (daysSince === 1) {
    recentAllocationPenalty = 0.6;
  } else if (daysSince === 2) {
    recentAllocationPenalty = 0.3;
  } else if (daysSince === 3) {
    recentAllocationPenalty = 0.1;
  } else {
    recentAllocationPenalty = 0.0;
  }

  // Calculate composite score
  const rawScore =
    weights.needGap * needGap +
    weights.vulnerability * vulnerability +
    weights.hungerUrgency * hungerUrgency +
    weights.proximity * proximity +
    weights.reliability * reliability -
    weights.recentAllocationPenalty * recentAllocationPenalty;

  const priorityScore = Math.max(0, Math.min(1, Math.round(rawScore * 1000) / 1000));

  // Generate explainability narrative
  const highlights: string[] = [];
  if (vulnerability > 0.7) {
    highlights.push(
      `High demographic vulnerability (${candidate.childrenCount} children, ${candidate.elderlyCount} elderly beneficiaries)`
    );
  }
  if (needGap > 0.6) {
    highlights.push(`High unmet need today (${unmetMeals} meals needed to reach capacity)`);
  }
  if (candidate.distanceKm <= 5) {
    highlights.push(`Close transit distance of ${candidate.distanceKm} km enables rapid dispatch`);
  }
  if (recentAllocationPenalty > 0.5) {
    highlights.push(`Fairness adjustment applied: organization received an allocation in the last 24h`);
  } else if (daysSince >= 3) {
    highlights.push(`Fairness prioritized: ${daysSince} days since last platform food allocation`);
  }

  const donorMessage = `${candidate.name} was selected because they support ${candidate.headcount} beneficiaries within ${candidate.distanceKm} km with an urgent dinner/lunch need gap.`;

  return {
    receiverId: candidate.id,
    name: candidate.name,
    organizationType: candidate.organizationType,
    headcount: candidate.headcount,
    distanceKm: candidate.distanceKm,
    priorityScore,
    breakdown: {
      needGap: Math.round(needGap * 100) / 100,
      vulnerability: Math.round(vulnerability * 100) / 100,
      hungerUrgency: Math.round(hungerUrgency * 100) / 100,
      proximity: Math.round(proximity * 100) / 100,
      reliability: Math.round(reliability * 100) / 100,
      recentAllocationPenalty: Math.round(recentAllocationPenalty * 100) / 100,
    },
    explanation: {
      summary: `Overall Priority Index: ${(priorityScore * 100).toFixed(1)}/100`,
      highlights,
      donorMessage,
    },
  };
}
