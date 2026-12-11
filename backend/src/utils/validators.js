import { z } from "zod";
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72)
});
export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72)
});
export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(1000),
  category: z.string().trim().min(2).max(50),
  price: z.coerce.number().min(0).max(1000000),
  durationMinutes: z.coerce.number().int().min(5).max(1440),
  isActive: z.boolean().optional()
});
export const updateServiceSchema = serviceSchema.partial().refine(v => Object.keys(v).length > 0, "Provide at least one field");
export const bookingSchema = z.object({
  service: objectId,
  scheduledAt: z.string().datetime({ offset: true }),
  timeSlot: z.string().trim().min(1).max(50),
  notes: z.string().trim().max(500).optional().default("")
});
export const updateBookingSchema = z.object({
  scheduledAt: z.string().datetime({ offset: true }).optional(),
  timeSlot: z.string().trim().min(1).max(50).optional(),
  notes: z.string().trim().max(500).optional()
}).refine(v => Object.keys(v).length > 0, "Provide at least one field");
export const bookingStatusSchema = z.object({ status: z.enum(["pending", "confirmed", "completed", "cancelled"]) });
export const aiSuggestionSchema = z.object({ request: z.string().trim().min(5).max(1000) });
export const idParamSchema = z.object({ id: objectId });
export const bookingQuerySchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
});
