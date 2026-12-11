import Service from "../models/Service.js";
import ApiError from "../utils/ApiError.js";
import { cacheGet, cacheSet, cacheDelete } from "./redisService.js";
const CACHE_KEY = "services:active:v1";

export async function listServices() {
  const cached = await cacheGet(CACHE_KEY);
  if (cached) return cached;
  const services = await Service.find({ isActive: true }).sort({ category: 1, name: 1 });
  const result = services.map(s => s.toObject());
  await cacheSet(CACHE_KEY, result, 300);
  return result;
}
export async function listAllServices() { return Service.find().sort({ createdAt: -1 }); }
export async function createService(data) {
  const service = await Service.create(data);
  await cacheDelete(CACHE_KEY);
  return service;
}
export async function updateService(id, data) {
  const service = await Service.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!service) throw new ApiError(404, "Service not found");
  await cacheDelete(CACHE_KEY);
  return service;
}
export async function deleteService(id) {
  const service = await Service.findByIdAndDelete(id);
  if (!service) throw new ApiError(404, "Service not found");
  await cacheDelete(CACHE_KEY);
  return service;
}
