import { z } from "zod";

export const DonationItemSchema = z.object({
  foodName: z.string().min(2, "Food name is required"),
  category: z.enum([
    "RICE_BIRYANI",
    "DAL_GRAVY",
    "ROTI_BREAD",
    "DRY_SABZI",
    "SWEETS",
    "SNACKS",
    "PACKAGED",
    "FRUITS",
    "OTHER",
  ]),
  quantity: z.number().positive("Quantity must be greater than 0"),
  unit: z.enum(["KILOGRAMS", "LITRES", "PIECES", "PACKETS", "VESSELS", "TRAYS"]),
  dietaryType: z.enum(["VEGETARIAN", "NON_VEGETARIAN", "VEGAN", "JAIN"]).default("VEGETARIAN"),
  approxKgPerContainer: z.number().optional(),
});

export const CreateDonationSchema = z.object({
  items: z.array(DonationItemSchema).min(1, "At least one food item must be added"),
  cookedAt: z.string().min(1, "Cooked time is required"),
  packedAt: z.string().min(1, "Packed time is required"),
  storageCondition: z.enum(["ROOM_TEMPERATURE", "HOT_HELD", "REFRIGERATED", "DRY_PACKAGED"]),
  packagingAvailable: z.boolean().default(true),
  pickupAddress: z.string().min(5, "Pickup address is required"),
  pickupLatitude: z.number().default(12.9716),
  pickupLongitude: z.number().default(77.5946),
  pickupWindowStart: z.string().min(1, "Pickup window start required"),
  pickupWindowEnd: z.string().min(1, "Pickup window end required"),
  customExpiry: z.string().optional(),
  deliveryPreference: z
    .enum(["SELF_PICKUP", "VOLUNTEER", "NGO_VEHICLE", "PAID_RIDER"])
    .default("VOLUNTEER"),
  photoUrl: z.string().optional(),
  safetyChecklist: z.object({
    notStale: z.boolean().refine((v) => v === true, "Must confirm food is fresh"),
    notIndividualLeftovers: z
      .boolean()
      .refine((v) => v === true, "Cannot be individual plate leftovers"),
    hygienicallyStored: z
      .boolean()
      .refine((v) => v === true, "Must confirm hygienic storage"),
    preparationTimeAccurate: z
      .boolean()
      .refine((v) => v === true, "Preparation time must be accurate"),
    appropriatePackaging: z
      .boolean()
      .refine((v) => v === true, "Packaging must be verified suitable"),
  }),
});
