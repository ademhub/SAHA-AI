import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

const SYSTEM = `Tu lis un message et décides si quelque chose mérite d'être mémorisé à long terme.
Mémoriser : objectifs, personnes importantes, préférences, événements significatifs.
Ne pas mémoriser : questions, humeurs passagères, sujets génériques.
Réponds UNIQUEMENT avec un tableau JSON de strings. Ex: ["L'utilisateur travaille chez Stripe."] ou []`;

export async function extractMemories(userMessage: string): Promise<string[]> {
  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 256,
      system: SYSTEM,
      messages: [{ role: "user", content: userMessage }],
    });
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return [];
    const match = text.text.match(/\[[\s\S]*\]/);
    if (!match) return [];
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((s): s is string => typeof s === "string");
  } catch {
    return [];
  }
}