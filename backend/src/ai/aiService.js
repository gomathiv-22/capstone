import Service from "../models/Service.js";
import { requestClassification } from "./llmClient.js";
import { suggestionSchema } from "./aiSchema.js";
import { classifyRequest } from "./keywordClassifier.js";

export async function suggestService(request) {
  const services = await Service.find({ isActive: true }).select("_id name category description").lean();
  const categories = [...new Set(services.map(s => s.category))];
  try {
    const raw = await requestClassification({
      request, categories,
      services: services.map(s => ({ id: String(s._id), name: s.name, category: s.category }))
    });
    const parsed = suggestionSchema.parse(JSON.parse(raw));
    if (!categories.includes(parsed.category)) throw new Error("Unknown category returned by AI");
    const validIds = new Set(services.map(s => String(s._id)));
    if (parsed.suggestedServices.some(id => !validIds.has(id))) throw new Error("AI returned unknown service IDs");
    return { ...parsed, source: "ai" };
  } catch (error) {
    console.warn("AI suggestion fallback activated:", error.message);
    return { ...classifyRequest(request, services), source: "fallback" };
  }
}
