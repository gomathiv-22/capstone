import { Router } from "express";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { aiSuggestionSchema } from "../utils/validators.js";
import { checkRateLimit } from "../services/redisService.js";
import ApiError from "../utils/ApiError.js";
import { suggest } from "../controllers/aiController.js";
const router = Router();
router.post("/suggest", protect, validate(aiSuggestionSchema), async (req, _res, next) => {
  const result = await checkRateLimit(`rl:ai:${req.user._id}`, 10, 60);
  if (!result.allowed) return next(new ApiError(429, "AI suggestion limit reached. Try again in a minute."));
  next();
}, suggest);
export default router;
