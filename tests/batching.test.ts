import { describe, it, expect } from "vitest";
import { evaluateBatchablePickups, PickupTask } from "../lib/core/batching";

describe("Logistics & Pickup Batching", () => {
  it("batches pickups within 2 km if rider capacity permits", () => {
    const riderLocation = { latitude: 12.9716, longitude: 77.5946 };
    const tasks: PickupTask[] = [
      {
        id: "task-1",
        donationId: "don-1",
        donorName: "Restaurant A",
        location: { latitude: 12.972, longitude: 77.595 }, // 0.1 km away
        weightKg: 10,
        meals: 25,
        safeExpiresAt: new Date(Date.now() + 3600000),
        dropOffLocation: { latitude: 12.98, longitude: 77.6 },
        receiverName: "Shelter 1",
      },
      {
        id: "task-2",
        donationId: "don-2",
        donorName: "Bakery B",
        location: { latitude: 12.973, longitude: 77.596 }, // 0.2 km away
        weightKg: 8,
        meals: 20,
        safeExpiresAt: new Date(Date.now() + 3600000),
        dropOffLocation: { latitude: 12.982, longitude: 77.602 },
        receiverName: "Shelter 2",
      },
    ];

    const batches = evaluateBatchablePickups(tasks, riderLocation, 25, 2.0);
    expect(batches.length).toBe(1);
    expect(batches[0].isBatched).toBe(true);
    expect(batches[0].tasks.length).toBe(2);
    expect(batches[0].routeStops.length).toBe(4); // 2 pickups + 2 drop-offs
  });
});
