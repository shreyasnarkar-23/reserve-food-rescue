import { describe, it, expect } from "vitest";
import {
  calculateExpiryTimestamp,
  isDonationExpired,
  getTimeRemainingMs,
  formatTimeRemaining,
  suggestAlternativeRescue,
  DEFAULT_STORAGE_CONFIG,
} from "../lib/core/expiry";

describe("Food Safety & Expiry Evaluation", () => {
  it("assigns 2 hours safety window for room temperature cooked food", () => {
    const cookedAt = new Date("2026-11-14T10:00:00Z");
    const expiresAt = calculateExpiryTimestamp(cookedAt, "ROOM_TEMPERATURE");
    expect(expiresAt.getTime() - cookedAt.getTime()).toBe(2 * 60 * 60 * 1000);
  });

  it("assigns 4 hours for hot held food and 24 hours for refrigerated food", () => {
    const cookedAt = new Date("2026-11-14T10:00:00Z");
    const hotExpires = calculateExpiryTimestamp(cookedAt, "HOT_HELD");
    const fridgeExpires = calculateExpiryTimestamp(cookedAt, "REFRIGERATED");

    expect(hotExpires.getTime() - cookedAt.getTime()).toBe(4 * 60 * 60 * 1000);
    expect(fridgeExpires.getTime() - cookedAt.getTime()).toBe(24 * 60 * 60 * 1000);
  });

  it("detects expired donations accurately", () => {
    const now = new Date("2026-11-14T14:00:00Z");
    const pastExpiry = new Date("2026-11-14T13:00:00Z");
    const futureExpiry = new Date("2026-11-14T15:00:00Z");

    expect(isDonationExpired(pastExpiry, now)).toBe(true);
    expect(isDonationExpired(futureExpiry, now)).toBe(false);
    expect(getTimeRemainingMs(pastExpiry, now)).toBe(0);
    expect(formatTimeRemaining(pastExpiry, now)).toBe("Expired");
    expect(formatTimeRemaining(futureExpiry, now)).toBe("1h 0m left");
  });

  it("suggests compost partner diversion when expired", () => {
    const activeRescue = suggestAlternativeRescue(false);
    expect(activeRescue).toBeNull();

    const expiredRescue = suggestAlternativeRescue(true);
    expect(expiredRescue).not.toBeNull();
    expect(expiredRescue?.suggestedOutlet).toBe("COMPOST_PARTNER");
  });
});
