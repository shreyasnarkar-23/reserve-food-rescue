import { describe, it, expect } from "vitest";
import {
  calculatePriorityScore,
  DEFAULT_MATCHING_WEIGHTS,
} from "../lib/core/matching";

describe("Intelligent Matching & Priority Scoring", () => {
  it("prioritizes vulnerable shelters with high need gaps and zero recent allocations", () => {
    const candidateA = {
      id: "orphanage-1",
      name: "Sneha Children Home",
      organizationType: "Orphanage",
      headcount: 50,
      currentReceivedTodayMeals: 0, // 100% need gap
      distanceKm: 3.5, // very close
      adultsCount: 5,
      childrenCount: 45, // very high vulnerability
      elderlyCount: 0,
      daysSinceLastDonation: 5, // zero recent allocation penalty
      reliabilityScore: 0.95,
      mealWindowUrgency: "HIGH" as const,
    };

    const candidateB = {
      id: "community-hall",
      name: "General Community Kitchen",
      organizationType: "Community Kitchen",
      headcount: 50,
      currentReceivedTodayMeals: 40, // only 20% need gap
      distanceKm: 18.0, // further away
      adultsCount: 45,
      childrenCount: 5,
      elderlyCount: 0,
      daysSinceLastDonation: 0, // received food earlier today (heavy fairness penalty)
      reliabilityScore: 0.85,
    };

    const scoreA = calculatePriorityScore(candidateA, DEFAULT_MATCHING_WEIGHTS);
    const scoreB = calculatePriorityScore(candidateB, DEFAULT_MATCHING_WEIGHTS);

    expect(scoreA.priorityScore).toBeGreaterThan(scoreB.priorityScore);
    expect(scoreA.breakdown.needGap).toBe(1);
    expect(scoreA.breakdown.recentAllocationPenalty).toBe(0);
    expect(scoreB.breakdown.recentAllocationPenalty).toBe(1);
    expect(scoreA.explanation.donorMessage).toContain("Sneha Children Home");
  });
});
