import { z } from "zod";

export const UserRoleSchema = z.enum(["DONOR", "RECEIVER", "DELIVERY_PARTNER", "ADMIN"]);

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const DonorRegisterSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(10, "Valid phone number required"),
  organizationName: z.string().min(2, "Organization name is required"),
  organizationType: z.string().min(2, "Select organization type"),
  contactPerson: z.string().min(2, "Contact person is required"),
  address: z.string().min(5, "Complete address is required"),
  latitude: z.number().default(12.9716),
  longitude: z.number().default(77.5946),
  fssaiLicense: z.string().optional(),
  csrContactEmail: z.string().email().optional().or(z.literal("")),
});

export const ReceiverRegisterSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(10, "Valid phone number required"),
  organizationName: z.string().min(2, "Organization name is required"),
  organizationType: z.string().min(2, "Select organization type"),
  contactPerson: z.string().min(2, "Contact person is required"),
  address: z.string().min(5, "Complete address is required"),
  latitude: z.number().default(12.9716),
  longitude: z.number().default(77.5946),
  headcount: z.number().min(5, "Minimum headcount is 5"),
  adultsCount: z.number().min(0).default(0),
  childrenCount: z.number().min(0).default(0),
  elderlyCount: z.number().min(0).default(0),
  dietaryConstraint: z.enum(["VEGETARIAN", "NON_VEGETARIAN", "VEGAN", "JAIN"]).default("VEGETARIAN"),
  storageCapacityKg: z.number().min(5).default(50),
  acceptingHoursStart: z.string().default("08:00"),
  acceptingHoursEnd: z.string().default("21:00"),
  canAcceptAtNight: z.boolean().default(false),
  hasOwnVehicle: z.boolean().default(false),
});

export const RiderRegisterSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(10, "Valid phone number required"),
  partnerType: z.enum(["VOLUNTEER", "NGO_DRIVER", "PAID_RIDER"]).default("VOLUNTEER"),
  vehicleType: z.enum(["BIKE", "CAR", "VAN"]).default("BIKE"),
  maxCapacityKg: z.number().min(5).default(20),
  serviceRadiusKm: z.number().min(1).default(15),
});
