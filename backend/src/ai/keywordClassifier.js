const keywords = {
  plumbing: ["leak", "pipe", "tap", "drain", "water", "toilet"],
  electrical: ["electric", "power", "switch", "socket", "wiring", "light", "fan"],
  hvac: ["ac", "air conditioner", "cooling", "refrigerator", "ventilation"],
  cleaning: ["clean", "dust", "stain", "wash", "deep clean"],
  appliance: ["washing machine", "microwave", "oven", "appliance"]
};
export function classifyRequest(request, services = []) {
  const text = request.toLowerCase();
  let category = "general";
  let best = 0;
  for (const [candidate, terms] of Object.entries(keywords)) {
    const score = terms.reduce((n, term) => n + (text.includes(term) ? 1 : 0), 0);
    if (score > best) { best = score; category = candidate; }
  }
  const urgent = ["flood", "smoke", "sparking", "fire", "burst", "danger"].some(w => text.includes(w));
  const urgency = urgent ? "high" : best ? "medium" : "low";
  const matching = services.filter(s => s.category.toLowerCase() === category || (category === "hvac" && /air|ac|cool/i.test(s.name)));
  return {
    category,
    urgency,
    suggestedServices: matching.slice(0, 3).map(s => String(s._id)),
    reasoning: best ? `Matched request keywords to the ${category} category.` : "No strong category keyword match; showing general guidance."
  };
}
