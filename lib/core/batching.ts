/**
 * ReServe Delivery Batching Algorithm
 */

import { Coordinates, calculateHaversineDistance, estimateTravelTimeMinutes } from "./distance";

export interface PickupTask {
  id: string;
  donationId: string;
  donorName: string;
  location: Coordinates;
  weightKg: number;
  meals: number;
  safeExpiresAt: Date;
  dropOffLocation: Coordinates;
  receiverName: string;
}

export interface RiderCapacity {
  maxWeightKg: number;
  currentWeightKg: number;
}

export interface BatchedRoute {
  isBatched: boolean;
  tasks: PickupTask[];
  totalDistanceKm: number;
  totalDurationMinutes: number;
  routeStops: {
    type: "PICKUP" | "DROPOFF";
    taskId: string;
    location: Coordinates;
    label: string;
  }[];
}

/**
 * Checks if two or more pickups can be batched for a single rider run
 */
export function evaluateBatchablePickups(
  pendingPickups: PickupTask[],
  riderLocation: Coordinates,
  riderMaxKg: number,
  maxPickupRadiusKm: number = 2.0
): BatchedRoute[] {
  if (pendingPickups.length === 0) return [];

  // Group pickups within 2 km of each other
  const batches: PickupTask[][] = [];
  const assigned = new Set<string>();

  for (let i = 0; i < pendingPickups.length; i++) {
    const current = pendingPickups[i];
    if (assigned.has(current.id)) continue;

    const group: PickupTask[] = [current];
    let groupWeight = current.weightKg;
    assigned.add(current.id);

    for (let j = i + 1; j < pendingPickups.length; j++) {
      const other = pendingPickups[j];
      if (assigned.has(other.id)) continue;

      const dist = calculateHaversineDistance(current.location, other.location);
      if (dist <= maxPickupRadiusKm && groupWeight + other.weightKg <= riderMaxKg) {
        group.push(other);
        groupWeight += other.weightKg;
        assigned.add(other.id);
      }
    }

    batches.push(group);
  }

  // Build nearest-neighbour ordered routes
  return batches.map((group) => {
    return buildNearestNeighbourRoute(group, riderLocation);
  });
}

function buildNearestNeighbourRoute(tasks: PickupTask[], startLocation: Coordinates): BatchedRoute {
  // Simple heuristic: Pick up all orders in nearest-neighbour order, then drop off in nearest-neighbour order
  const stops: BatchedRoute["routeStops"] = [];
  let currentLocation = startLocation;
  let totalDistance = 0;

  // 1. Order pickups
  const unvisitedPickups = [...tasks];
  while (unvisitedPickups.length > 0) {
    unvisitedPickups.sort((a, b) => {
      const distA = calculateHaversineDistance(currentLocation, a.location);
      const distB = calculateHaversineDistance(currentLocation, b.location);
      return distA - distB;
    });

    const next = unvisitedPickups.shift()!;
    const legDist = calculateHaversineDistance(currentLocation, next.location);
    totalDistance += legDist;
    currentLocation = next.location;

    stops.push({
      type: "PICKUP",
      taskId: next.id,
      location: next.location,
      label: `Pickup: ${next.donorName}`,
    });
  }

  // 2. Order drop-offs
  const unvisitedDrops = [...tasks];
  while (unvisitedDrops.length > 0) {
    unvisitedDrops.sort((a, b) => {
      const distA = calculateHaversineDistance(currentLocation, a.dropOffLocation);
      const distB = calculateHaversineDistance(currentLocation, b.dropOffLocation);
      return distA - distB;
    });

    const next = unvisitedDrops.shift()!;
    const legDist = calculateHaversineDistance(currentLocation, next.dropOffLocation);
    totalDistance += legDist;
    currentLocation = next.dropOffLocation;

    stops.push({
      type: "DROPOFF",
      taskId: next.id,
      location: next.dropOffLocation,
      label: `Drop-off: ${next.receiverName}`,
    });
  }

  const durationMinutes = estimateTravelTimeMinutes(totalDistance, 20, stops.length * 5);

  return {
    isBatched: tasks.length > 1,
    tasks,
    totalDistanceKm: Math.round(totalDistance * 100) / 100,
    totalDurationMinutes: durationMinutes,
    routeStops: stops,
  };
}
