import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import env from "../config/env.js";

export async function requestClassification({ request, categories, services }) {
  if (env.AI_PROVIDER === "openai") {
    if (!env.OPENAI_API_KEY) throw new Error("AI key is not configured");
    const client = new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: env.AI_TIMEOUT_MS, maxRetries: 0 });
    const response = await client.chat.completions.create({
      model: env.OPENAI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Classify the request. Return JSON only with category, urgency (low|medium|high), suggestedServices (IDs from supplied services only), reasoning." },
        { role: "user", content: JSON.stringify({ request, categories, services }) }
      ]
    });
    return response.choices[0].message.content;
  }
  if (!env.GEMINI_API_KEY) throw new Error("AI key is not configured");
  const client = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  const model = client.getGenerativeModel({
    model: env.GEMINI_MODEL,
    generationConfig: { responseMimeType: "application/json", responseSchema: {
      type: "OBJECT",
      properties: {
        category: { type: "STRING" },
        urgency: { type: "STRING", enum: ["low", "medium", "high"] },
        suggestedServices: { type: "ARRAY", items: { type: "STRING" } },
        reasoning: { type: "STRING" }
      },
      required: ["category", "urgency", "suggestedServices", "reasoning"]
    } }
  });
  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: JSON.stringify({ request, categories, services }) }] }],
    requestOptions: { timeout: env.AI_TIMEOUT_MS }
  });
  return result.response.text();
}
