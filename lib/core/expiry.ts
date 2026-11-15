/**
 * ReServe Food Safety & Expiry Evaluation
 */

export type StorageCondition = "ROOM_TEMPERATURE" | "HOT_HELD" | "REFRIGERATED" | "DRY_PACKAGED";

export interface SafeStorageConfig {
  roomTemperatureHours: number; // 2 hours default
  hotHeldHours: number; // 4 hours default
  refrigeratedHours: number; // 24 hours default
  dryPackagedHours: number; // 72 hours default
}

export const DEFAULT_STORAGE_CONFIG: SafeStorageConfig = {
  roomTemperatureHours: 2,
  hotHeldHours: 4,
  refrigeratedHours: 24,
  dryPackagedHours: 72,
};

/**
 * Calculates strict expiration date based on cooked/packed timestamp and storage conditions
 */
export function calculateExpiryTimestamp(
  preparedAt: Date,
  storageCondition: StorageCondition,
  customBestBefore?: Date,
  config: SafeStorageConfig = DEFAULT_STORAGE_CONFIG
): Date {
  if (customBestBefore && !isNaN(customBestBefore.getTime())) {
    return new Date(customBestBefore);
  }

  const prepTime = new Date(preparedAt).getTime();
  let validHours: number;

  switch (storageCondition) {
    case "ROOM_TEMPERATURE":
      validHours = config.roomTemperatureHours;
      break;
    case "HOT_HELD":
      validHours = config.hotHeldHours;
      break;
    case "REFRIGERATED":
      validHours = config.refrigeratedHours;
      break;
    case "DRY_PACKAGED":
    default:
      validHours = config.dryPackagedHours;
      break;
  }

  return new Date(prepTime + validHours * 60 * 60 * 1000);
}

/**
 * Validates if food donation has already expired
 */
export function isDonationExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return new Date(expiresAt).getTime() <= new Date(now).getTime();
}

/**
 * Gets remaining time in milliseconds (clamped to 0)
 */
export function getTimeRemainingMs(expiresAt: Date, now: Date = new Date()): number {
  const diff = new Date(expiresAt).getTime() - new Date(now).getTime();
  return Math.max(0, diff);
}

/**
 * Human readable countdown (e.g., "1h 45m" or "Expired")
 */
export function formatTimeRemaining(expiresAt: Date, now: Date = new Date()): string {
  const ms = getTimeRemainingMs(expiresAt, now);
  if (ms <= 0) return "Expired";

  const totalMinutes = Math.floor(ms / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return `${days}d ${remHours}h left`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }
  return `${minutes}m left`;
}

/**
 * Alternative rescue outlets when human consumption window is missed
 */
export function suggestAlternativeRescue(isExpired: boolean): {
  suggestedOutlet: "COMPOST_PARTNER" | "ANIMAL_SHELTER" | "BIOMETHANATION";
  title: string;
  description: string;
} | null {
  if (!isExpired) return null;

  return {
    suggestedOutlet: "COMPOST_PARTNER",
    title: "Eco-Safe Diversion (Compost / Biomethanation)",
    description:
      "This donation has exceeded safe human consumption parameters. ReServe recommends diverting to verified agricultural compost or biomethanation partners to prevent landfill methane generation.",
  };
}
