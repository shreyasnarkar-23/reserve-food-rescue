/**
 * ReServe Split Allocation Algorithm
 */

import { ScoredReceiver } from "./matching";

export interface AllocationConfig {
  minMealsPerReceiver: number; // default 10
  maxReceiversPerDonation: number; // default 4
}

export const DEFAULT_ALLOCATION_CONFIG: AllocationConfig = {
  minMealsPerReceiver: 10,
  maxReceiversPerDonation: 4,
};

export interface PlannedAllocation {
  receiverId: string;
  receiverName: string;
  priorityScore: number;
  allocatedMeals: number;
  distanceKm: number;
  scoreBreakdown: ScoredReceiver["breakdown"];
  explanation: ScoredReceiver["explanation"];
}

export interface SplitAllocationResult {
  totalAvailableMeals: number;
  totalAllocatedMeals: number;
  unallocatedMeals: number;
  allocations: PlannedAllocation[];
}

/**
 * Greedily splits donation across top-priority receivers respecting constraints
 */
export function calculateSplitAllocation(
  availableMeals: number,
  scoredReceivers: (ScoredReceiver & { remainingCapacityMeals: number })[],
  config: AllocationConfig = DEFAULT_ALLOCATION_CONFIG
): SplitAllocationResult {
  // Sort receivers in descending order of priority score
  const sorted = [...scoredReceivers].sort((a, b) => b.priorityScore - a.priorityScore);

  let remainingToAllocate = availableMeals;
  const allocations: PlannedAllocation[] = [];

  for (const receiver of sorted) {
    if (allocations.length >= config.maxReceiversPerDonation) {
      break;
    }
    if (remainingToAllocate < config.minMealsPerReceiver) {
      break;
    }

    // Capacity is min of remaining need/capacity and available food
    const receiverCapacity = Math.max(0, receiver.remainingCapacityMeals);
    if (receiverCapacity < config.minMealsPerReceiver) {
      continue;
    }

    const proposedMeals = Math.min(receiverCapacity, remainingToAllocate);
    if (proposedMeals >= config.minMealsPerReceiver) {
      allocations.push({
        receiverId: receiver.receiverId,
        receiverName: receiver.name,
        priorityScore: receiver.priorityScore,
        allocatedMeals: proposedMeals,
        distanceKm: receiver.distanceKm,
        scoreBreakdown: receiver.breakdown,
        explanation: receiver.explanation,
      });

      remainingToAllocate -= proposedMeals;
    }
  }

  return {
    totalAvailableMeals: availableMeals,
    totalAllocatedMeals: availableMeals - remainingToAllocate,
    unallocatedMeals: remainingToAllocate,
    allocations,
  };
}
