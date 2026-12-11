import asyncHandler from "../utils/asyncHandler.js";
import * as serviceService from "../services/serviceService.js";
export const list = asyncHandler(async (_req, res) => res.json({ success: true, data: await serviceService.listServices() }));
export const listAll = asyncHandler(async (_req, res) => res.json({ success: true, data: await serviceService.listAllServices() }));
export const create = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await serviceService.createService(req.body) }));
export const update = asyncHandler(async (req, res) => res.json({ success: true, data: await serviceService.updateService(req.params.id, req.body) }));
export const remove = asyncHandler(async (req, res) => { await serviceService.deleteService(req.params.id); res.json({ success: true, message: "Service deleted" }); });
