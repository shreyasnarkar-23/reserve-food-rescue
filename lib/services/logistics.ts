/**
 * ReServe Logistics Provider Interface & Mock Paid Rider Provider
 */

export interface DeliveryQuoteRequest {
  pickupLatitude: number;
  pickupLongitude: number;
  dropoffLatitude: number;
  dropoffLongitude: number;
  weightKg: number;
}

export interface DeliveryQuote {
  quoteId: string;
  providerName: string;
  estimatedCostInr: number;
  estimatedPickupMinutes: number;
  estimatedDeliveryMinutes: number;
}

export interface ILogisticsProvider {
  getQuote(req: DeliveryQuoteRequest): Promise<DeliveryQuote>;
  dispatchRider(quoteId: string): Promise<{ trackingNumber: string; riderName: string; riderPhone: string }>;
}

export class MockPaidRiderProvider implements ILogisticsProvider {
  async getQuote(req: DeliveryQuoteRequest): Promise<DeliveryQuote> {
    // Basic estimation logic: 40 base + 12 per km
    const dLat = req.dropoffLatitude - req.pickupLatitude;
    const dLon = req.dropoffLongitude - req.pickupLongitude;
    const approxDistKm = Math.sqrt(dLat * dLat + dLon * dLon) * 111;
    const cost = Math.round(40 + approxDistKm * 12);

    return {
      quoteId: `MOCK-QUOTE-${Date.now()}`,
      providerName: "HyperLocal Express (Simulated)",
      estimatedCostInr: Math.max(50, cost),
      estimatedPickupMinutes: 12,
      estimatedDeliveryMinutes: Math.round(15 + approxDistKm * 3),
    };
  }

  async dispatchRider(quoteId: string) {
    return {
      trackingNumber: `TRK-${quoteId.slice(-6)}`,
      riderName: "Suresh Gowda (Partner Fleet)",
      riderPhone: "+91 98450 12345",
    };
  }
}

export const paidRiderProvider = new MockPaidRiderProvider();
