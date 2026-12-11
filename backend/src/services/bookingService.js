import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import ApiError from "../utils/ApiError.js";

export function canTransition(from, to) {
  const transitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["completed", "cancelled"],
    completed: [],
    cancelled: []
  };
  return transitions[from]?.includes(to) || false;
}
export async function ensureSlotAvailable({ service, scheduledAt, timeSlot, excludeId }) {
  const query = { service, scheduledAt, timeSlot, status: { $in: ["pending", "confirmed"] } };
  if (excludeId) query._id = { $ne: excludeId };
  if (await Booking.exists(query)) throw new ApiError(409, "This service time slot is already booked");
}
export async function createBooking(customer, data) {
  const service = await Service.findById(data.service);
  if (!service || !service.isActive) throw new ApiError(404, "Active service not found");
  const scheduledAt = new Date(data.scheduledAt);
  if (scheduledAt <= new Date()) throw new ApiError(400, "Booking must be in the future");
  await ensureSlotAvailable({ service: service._id, scheduledAt, timeSlot: data.timeSlot });
  try {
    return await Booking.create({ ...data, customer, scheduledAt });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, "This service time slot is already booked");
    throw error;
  }
}
export async function getCustomerBookings(customer, query = {}) {
  const filter = { customer };
  if (query.status) filter.status = query.status;
  return Booking.find(filter).populate("service").sort({ scheduledAt: 1 });
}
export async function getAllBookings(query = {}) {
  const filter = {};
  if (query.status) filter.status = query.status;
  const page = query.page || 1, limit = query.limit || 10;
  const [items, total] = await Promise.all([
    Booking.find(filter).populate("service").populate("customer", "name email").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Booking.countDocuments(filter)
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
}
export async function getBookingForCustomer(id, customer) {
  const booking = await Booking.findOne({ _id: id, customer }).populate("service");
  if (!booking) throw new ApiError(404, "Booking not found");
  return booking;
}
export async function updateCustomerBooking(id, customer, data) {
  const booking = await Booking.findOne({ _id: id, customer });
  if (!booking) throw new ApiError(404, "Booking not found");
  if (booking.status !== "pending") throw new ApiError(400, "Only pending bookings can be edited");
  const scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : booking.scheduledAt;
  const timeSlot = data.timeSlot ?? booking.timeSlot;
  if (scheduledAt <= new Date()) throw new ApiError(400, "Booking must be in the future");
  await ensureSlotAvailable({ service: booking.service, scheduledAt, timeSlot, excludeId: booking._id });
  Object.assign(booking, data, { scheduledAt, timeSlot });
  try { await booking.save(); }
  catch (error) { if (error.code === 11000) throw new ApiError(409, "This service time slot is already booked"); throw error; }
  return booking.populate("service");
}
export async function cancelCustomerBooking(id, customer) {
  const booking = await Booking.findOne({ _id: id, customer });
  if (!booking) throw new ApiError(404, "Booking not found");
  if (!canTransition(booking.status, "cancelled")) throw new ApiError(400, "Booking cannot be cancelled in its current state");
  booking.status = "cancelled";
  await booking.save();
  return booking;
}
export async function changeBookingStatus(id, status) {
  const booking = await Booking.findById(id);
  if (!booking) throw new ApiError(404, "Booking not found");
  if (!canTransition(booking.status, status)) throw new ApiError(400, `Invalid status transition: ${booking.status} to ${status}`);
  booking.status = status;
  await booking.save();
  return booking.populate(["service", { path: "customer", select: "name email" }]);
}
