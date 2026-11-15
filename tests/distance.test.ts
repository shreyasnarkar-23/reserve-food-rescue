import { describe, it, expect } from "vitest";
import {
  calculateHaversineDistance,
  estimateTravelTimeMinutes,
} from "../lib/core/distance";

describe("Haversine Distance & Transit Estimation", () => {
  it("calculates distance between two Bengaluru landmarks accurately", () => {
    // MG Road (12.9754, 77.6066) to Koramangala (12.9352, 77.6245)
    const mgRoad = { latitude: 12.9754, longitude: 77.6066 };
    const koramangala = { latitude: 12.9352, longitude: 77.6245 };

    const distance = calculateHaversineDistance(mgRoad, koramangala);
    // Distance is approx 4.8 - 5.0 km
    expect(distance).toBeGreaterThan(4.5);
    expect(distance).toBeLessThan(5.5);
  });

  it("returns 0 km for identical coordinates", () => {
    const point = { latitude: 12.9716, longitude: 77.5946 };
    expect(calculateHaversineDistance(point, point)).toBe(0);
  });

  it("estimates travel time with speed and handling buffer", () => {
    // 10 km @ 20 km/h = 30 minutes + 15 min buffer = 45 minutes
    const time = estimateTravelTimeMinutes(10, 20, 15);
    expect(time).toBe(45);
  });
});
