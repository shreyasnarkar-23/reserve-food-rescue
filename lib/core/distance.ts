/**
 * Haversine formula and distance calculations for ReServe
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculates great-circle distance between two points on Earth using Haversine formula
 * @returns Distance in kilometers
 */
export function calculateHaversineDistance(
  coord1: Coordinates,
  coord2: Coordinates
): number {
  const R = 6371; // Earth radius in kilometers
  const dLat = toRad(coord2.latitude - coord1.latitude);
  const dLon = toRad(coord2.longitude - coord1.longitude);

  const lat1 = toRad(coord1.latitude);
  const lat2 = toRad(coord2.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  // Round to 2 decimal places
  return Math.round(distance * 100) / 100;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Estimates transit time in minutes given distance, average city speed (km/h), and buffer (minutes)
 */
export function estimateTravelTimeMinutes(
  distanceKm: number,
  averageSpeedKmH: number = 20,
  handlingBufferMinutes: number = 15
): number {
  if (distanceKm <= 0) return handlingBufferMinutes;
  const travelHours = distanceKm / averageSpeedKmH;
  const travelMinutes = travelHours * 60;
  return Math.round(travelMinutes + handlingBufferMinutes);
}
