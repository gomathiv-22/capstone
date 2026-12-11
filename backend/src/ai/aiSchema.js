import { z } from "zod";
export const suggestionSchema = z.object({
  category: z.string().min(1).max(50),
  urgency: z.enum(["low", "medium", "high"]),
  suggestedServices: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(5),
  reasoning: z.string().min(1).max(500)
}).strict();
