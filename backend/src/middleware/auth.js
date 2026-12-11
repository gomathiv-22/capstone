import jwt from "jsonwebtoken";
import User from "../models/User.js";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new ApiError(401, "Authentication required");
  let payload;
  try { payload = jwt.verify(header.slice(7), env.JWT_SECRET); }
  catch { throw new ApiError(401, "Invalid or expired token"); }
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, "User account no longer exists");
  req.user = user;
  next();
});
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, "Authentication required"));
  if (!roles.includes(req.user.role)) return next(new ApiError(403, "Insufficient permissions"));
  next();
};
