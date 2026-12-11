import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { registerSchema, loginSchema } from "../utils/validators.js";
import { checkRateLimit } from "../services/redisService.js";
import ApiError from "../utils/ApiError.js";
const router = Router();
const loginLimit = async (req, _res, next) => {
  const key = `rl:login:${req.ip}:${String(req.body.email || "").toLowerCase()}`;
  const result = await checkRateLimit(key, 5, 60);
  if (!result.allowed) return next(new ApiError(429, "Too many login attempts. Try again shortly."));
  next();
};
router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), loginLimit, login);
router.get("/me", protect, me);
export default router;
