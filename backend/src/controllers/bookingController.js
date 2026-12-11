import asyncHandler from "../utils/asyncHandler.js";
import * as bookingService from "../services/bookingService.js";
export const create = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await bookingService.createBooking(req.user._id, req.body) }));
export const mine = asyncHandler(async (req, res) => res.json({ success: true, data: await bookingService.getCustomerBookings(req.user._id, req.query) }));
export const one = asyncHandler(async (req, res) => res.json({ success: true, data: await bookingService.getBookingForCustomer(req.params.id, req.user._id) }));
export const updateMine = asyncHandler(async (req, res) => res.json({ success: true, data: await bookingService.updateCustomerBooking(req.params.id, req.user._id, req.body) }));
export const cancelMine = asyncHandler(async (req, res) => res.json({ success: true, data: await bookingService.cancelCustomerBooking(req.params.id, req.user._id) }));
export const all = asyncHandler(async (req, res) => res.json({ success: true, data: await bookingService.getAllBookings(req.query) }));
export const updateStatus = asyncHandler(async (req, res) => res.json({ success: true, data: await bookingService.changeBookingStatus(req.params.id, req.body.status) }));
