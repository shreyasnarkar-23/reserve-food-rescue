import { describe, it, expect } from "vitest";
import {
  filterEligibleReceivers,
  isDietaryCompatible,
  isWithinAcceptingHours,
  ReceiverCandidate,
  DonationRequirement,
} from "../lib/core/eligibility";

describe("Receiver Eligibility Filtering", () => {
  it("enforces dietary compatibility rules", () => {
    expect(isDietaryCompatible("VEGETARIAN", "VEGETARIAN")).toBe(true);
    expect(isDietaryCompatible("NON_VEGETARIAN", "VEGETARIAN")).toBe(false);
    expect(isDietaryCompatible("VEGAN", "VEGETARIAN")).toBe(true);
    expect(isDietaryCompatible("NON_VEGETARIAN", "NON_VEGETARIAN")).toBe(true);
  });

  it("checks operating hours and night delivery permissions", () => {
    const dayTime = new Date("2026-11-14T14:30:00");
    const nightTime = new Date("2026-11-14T23:00:00");

    expect(isWithinAcceptingHours(dayTime, "08:00", "20:00", false)).toBe(true);
    expect(isWithinAcceptingHours(nightTime, "08:00", "20:00", false)).toBe(false);
    expect(isWithinAcceptingHours(nightTime, "20:00", "04:00", true)).toBe(true);
  });

  it("excludes unverified, suspended, or distant receivers whose transit exceeds expiry", () => {
    const evaluationTime = new Date("2026-11-14T12:00:00Z");
    const candidates: ReceiverCandidate[] = [
      {
        id: "rec-1",
        name: "Verified Shelter",
        organizationType: "Orphanage",
        verificationStatus: "VERIFIED",
        status: "ACCEPTING",
        headcount: 50,
        currentReceivedTodayMeals: 0,
        storageCapacityKg: 100,
        acceptingHoursStart: "08:00",
        acceptingHoursEnd: "22:00",
        canAcceptAtNight: false,
        dietaryConstraint: "VEGETARIAN",
        latitude: 12.9716,
        longitude: 77.5946,
        adultsCount: 10,
        childrenCount: 40,
        elderlyCount: 0,
      },
      {
        id: "rec-2",
        name: "Pending Verification Center",
        organizationType: "Shelter",
        verificationStatus: "PENDING",
        status: "ACCEPTING",
        headcount: 40,
        currentReceivedTodayMeals: 0,
        storageCapacityKg: 50,
        acceptingHoursStart: "08:00",
        acceptingHoursEnd: "22:00",
        canAcceptAtNight: false,
        dietaryConstraint: "VEGETARIAN",
        latitude: 12.972,
        longitude: 77.595,
        adultsCount: 20,
        childrenCount: 20,
        elderlyCount: 0,
      },
    ];

    const donation: DonationRequirement = {
      id: "don-1",
      donorLatitude: 12.9754,
      donorLongitude: 77.6066,
      dietaryType: "VEGETARIAN",
      expiresAt: new Date("2026-11-14T15:00:00Z"), // 3 hours window
      totalWeightKg: 20,
      totalMeals: 50,
    };

    const { eligible, excluded } = filterEligibleReceivers(candidates, donation, evaluationTime);
    expect(eligible.length).toBe(1);
    expect(eligible[0].receiverId).toBe("rec-1");

    expect(excluded.length).toBe(1);
    expect(excluded[0].receiverId).toBe("rec-2");
    expect(excluded[0].reasonsExcluded).toContain("Receiver is not verified by admin");
  });
});
