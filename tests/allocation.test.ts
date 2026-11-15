import { describe, it, expect } from "vitest";
import {
  calculateSplitAllocation,
  DEFAULT_ALLOCATION_CONFIG,
} from "../lib/core/allocation";

describe("Split Allocation Engine", () => {
  it("splits large donation across top ranked receivers without exceeding capacity", () => {
    const scoredReceivers = [
      {
        receiverId: "rec-1",
        name: "Hope Home",
        organizationType: "Orphanage",
        headcount: 50,
        distanceKm: 2,
        priorityScore: 0.88,
        remainingCapacityMeals: 40,
        breakdown: {
          needGap: 1,
          vulnerability: 0.9,
          hungerUrgency: 0.8,
          proximity: 0.9,
          reliability: 0.9,
          recentAllocationPenalty: 0,
        },
        explanation: {
          summary: "Top ranked",
          highlights: ["High need"],
          donorMessage: "Great match",
        },
      },
      {
        receiverId: "rec-2",
        name: "Elder Sanctuary",
        organizationType: "Old Age Home",
        headcount: 30,
        distanceKm: 4,
        priorityScore: 0.75,
        remainingCapacityMeals: 25,
        breakdown: {
          needGap: 0.8,
          vulnerability: 0.8,
          hungerUrgency: 0.7,
          proximity: 0.8,
          reliability: 0.9,
          recentAllocationPenalty: 0,
        },
        explanation: {
          summary: "Second ranked",
          highlights: ["Elderly care"],
          donorMessage: "Great match",
        },
      },
    ];

    const result = calculateSplitAllocation(60, scoredReceivers, DEFAULT_ALLOCATION_CONFIG);

    expect(result.totalAllocatedMeals).toBe(60);
    expect(result.unallocatedMeals).toBe(0);
    expect(result.allocations.length).toBe(2);
    expect(result.allocations[0].receiverId).toBe("rec-1");
    expect(result.allocations[0].allocatedMeals).toBe(40);
    expect(result.allocations[1].receiverId).toBe("rec-2");
    expect(result.allocations[1].allocatedMeals).toBe(20);
  });

  it("enforces minimum allocation threshold of 10 meals", () => {
    const scoredReceivers = [
      {
        receiverId: "rec-tiny",
        name: "Tiny Shelter",
        organizationType: "Shelter",
        headcount: 5,
        distanceKm: 2,
        priorityScore: 0.8,
        remainingCapacityMeals: 6, // under 10 minimum
        breakdown: {
          needGap: 1,
          vulnerability: 0.5,
          hungerUrgency: 0.5,
          proximity: 0.9,
          reliability: 0.9,
          recentAllocationPenalty: 0,
        },
        explanation: {
          summary: "",
          highlights: [],
          donorMessage: "",
        },
      },
    ];

    const result = calculateSplitAllocation(50, scoredReceivers, DEFAULT_ALLOCATION_CONFIG);
    expect(result.allocations.length).toBe(0);
    expect(result.unallocatedMeals).toBe(50);
  });
});
