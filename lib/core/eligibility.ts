/**
 * ReServe Receiver Eligibility Filter
 */

import { Coordinates, calculateHaversineDistance, estimateTravelTimeMinutes } from "./distance";
import { isDonationExpired } from "./expiry";

export type DietaryType = "VEGETARIAN" | "NON_VEGETARIAN" | "VEGAN" | "JAIN";
export type ReceiverStatus = "ACCEPTING" | "NOT_ACCEPTING" | "SUSPENDED";
export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface ReceiverCandidate {
  id: string;
  name: string;
  organizationType: string;
  verificationStatus: VerificationStatus;
  status: ReceiverStatus;
  headcount: number;
  currentReceivedTodayMeals: number;
  storageCapacityKg: number;
  acceptingHoursStart: string; // "08:00"
  acceptingHoursEnd: string; // "21:00"
  canAcceptAtNight: boolean;
  dietaryConstraint: DietaryType;
  latitude: number;
  longitude: number;
  adultsCount: number;
  childrenCount: number;
  elderlyCount: number;
  vulnerabilityTier?: "HIGH" | "MEDIUM" | "STANDARD"; // orphanages, destitute shelters = HIGH
  reliabilityScore?: number; // 0 to 1
  daysSinceLastDonation?: number;
}

export interface DonationRequirement {
  id: string;
  donorLatitude: number;
  donorLongitude: number;
  dietaryType: DietaryType;
  expiresAt: Date;
  totalWeightKg: number;
  totalMeals: number;
  citySpeedKmH?: number;
  handlingBufferMinutes?: number;
}

export interface EligibilityResult {
  receiverId: string;
  isEligible: boolean;
  reasonsExcluded: string[];
  distanceKm: number;
  estimatedTransitMinutes: number;
  remainingCapacityMeals: number;
}

/**
 * Checks if dietary classification of food matches receiver constraints
 */
export function isDietaryCompatible(foodType: DietaryType, receiverDiet: DietaryType): boolean {
  if (receiverDiet === "NON_VEGETARIAN") {
    // Non-veg accepting receiver can accept anything
    return true;
  }
  if (receiverDiet === "VEGETARIAN") {
    // Vegetarian receiver can accept veg or vegan or jain, but not non-veg
    return foodType !== "NON_VEGETARIAN";
  }
  if (receiverDiet === "VEGAN") {
    return foodType === "VEGAN";
  }
  if (receiverDiet === "JAIN") {
    return foodType === "JAIN";
  }
  return true;
}

/**
 * Evaluates whether receiver is within operating / accepting hours
 */
export function isWithinAcceptingHours(
  currentTime: Date,
  start: string,
  end: string,
  canAcceptAtNight: boolean
): boolean {
  const currentHours = currentTime.getHours();
  const currentMinutes = currentTime.getMinutes();
  const currentTotal = currentHours * 60 + currentMinutes;

  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);
  const startTotal = startH * 60 + startM;
  const endTotal = endH * 60 + endM;

  const isNight = currentHours >= 21 || currentHours < 6;
  if (isNight && !canAcceptAtNight) {
    return false;
  }

  if (startTotal <= endTotal) {
    return currentTotal >= startTotal && currentTotal <= endTotal;
  } else {
    // Overnight window (e.g. 20:00 to 04:00)
    return currentTotal >= startTotal || currentTotal <= endTotal;
  }
}

/**
 * Evaluates candidates against all ReServe Step 1 eligibility criteria
 */
export function filterEligibleReceivers(
  candidates: ReceiverCandidate[],
  donation: DonationRequirement,
  evaluationTime: Date = new Date()
): { eligible: EligibilityResult[]; excluded: EligibilityResult[] } {
  const eligible: EligibilityResult[] = [];
  const excluded: EligibilityResult[] = [];

  const donorCoord: Coordinates = {
    latitude: donation.donorLatitude,
    longitude: donation.donorLongitude,
  };

  const speed = donation.citySpeedKmH ?? 20;
  const buffer = donation.handlingBufferMinutes ?? 15;

  for (const receiver of candidates) {
    const reasons: string[] = [];

    // 1. Verification
    if (receiver.verificationStatus !== "VERIFIED") {
      reasons.push("Receiver is not verified by admin");
    }

    // 2. Status
    if (receiver.status === "SUSPENDED") {
      reasons.push("Receiver account is suspended");
    } else if (receiver.status !== "ACCEPTING") {
      reasons.push("Receiver is currently marked as not accepting donations");
    }

    // 3. Operating hours
    if (
      !isWithinAcceptingHours(
        evaluationTime,
        receiver.acceptingHoursStart,
        receiver.acceptingHoursEnd,
        receiver.canAcceptAtNight
      )
    ) {
      reasons.push("Outside receiver operating hours");
    }

    // 4. Dietary compatibility
    if (!isDietaryCompatible(donation.dietaryType, receiver.dietaryConstraint)) {
      reasons.push(
        `Dietary mismatch: donation is ${donation.dietaryType}, receiver accepts ${receiver.dietaryConstraint}`
      );
    }

    // 5. Distance and Safe Transit Window
    const receiverCoord: Coordinates = {
      latitude: receiver.latitude,
      longitude: receiver.longitude,
    };
    const distanceKm = calculateHaversineDistance(donorCoord, receiverCoord);
    const estimatedTransitMinutes = estimateTravelTimeMinutes(distanceKm, speed, buffer);

    const projectedDeliveryTime = new Date(
      evaluationTime.getTime() + estimatedTransitMinutes * 60 * 1000
    );

    if (isDonationExpired(donation.expiresAt, projectedDeliveryTime)) {
      reasons.push(
        `Delivery would arrive after food safety window (requires ${estimatedTransitMinutes} min)`
      );
    }

    // 6. Remaining capacity
    const remainingCapacityMeals = Math.max(
      0,
      receiver.headcount * 1.5 - receiver.currentReceivedTodayMeals
    );
    if (remainingCapacityMeals < 10) {
      reasons.push("Receiver daily capacity is already fulfilled");
    }

    // 7. Weight storage capacity check (heuristic: each meal approx 0.4 kg)
    const neededKgEstimate = Math.min(donation.totalWeightKg, remainingCapacityMeals * 0.4);
    if (receiver.storageCapacityKg < neededKgEstimate * 0.5) {
      reasons.push("Insufficient storage capacity at receiver facility");
    }

    const result: EligibilityResult = {
      receiverId: receiver.id,
      isEligible: reasons.length === 0,
      reasonsExcluded: reasons,
      distanceKm,
      estimatedTransitMinutes,
      remainingCapacityMeals,
    };

    if (result.isEligible) {
      eligible.push(result);
    } else {
      excluded.push(result);
    }
  }

  return { eligible, excluded };
}
