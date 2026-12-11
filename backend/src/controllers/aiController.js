import asyncHandler from "../utils/asyncHandler.js";
import { suggestService } from "../ai/aiService.js";
export const suggest = asyncHandler(async (req, res) => {
  const result = await suggestService(req.body.request);
  res.json({ success: true, data: result });
});
