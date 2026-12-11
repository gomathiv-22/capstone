import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { generateToken } from "../utils/jwt.js";

export async function registerUser(data) {
  if (await User.exists({ email: data.email.toLowerCase() })) throw new ApiError(409, "Email is already registered");
  const user = await User.create({ ...data, role: "customer" });
  return { user, token: generateToken(user._id) };
}
export async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, "Invalid email or password");
  return { user, token: generateToken(user._id) };
}
