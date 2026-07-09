import Groq from "groq-sdk";
import { ClauseExtractionSchema, type ClauseExtractionResult } from "@/types";

const SYSTEM_PROMPT = `You are a contract review assistant for a legal/ops team.
You will be given the raw extracted text of a contract. Identify the
individual clauses that matter for risk review (liability, termination,
indemnification, confidentiality, payment terms, IP ownership, governing law,
non-compete, auto-renewal, dispute resolution, and similar).

For each clause you find, assign a risk level:
- HIGH: unusual, uncapped, one-sided, or missing protection a reviewer must see.
- MEDIUM: worth a second look, but not unusual for this contract type.
- LOW: standard boilerplate, no action needed.

Respond with ONLY valid JSON, no prose, no markdown fences, matching this
exact shape:
{"clauses":[{"title":"string","riskLevel":"HIGH|MEDIUM|LOW","summary":"one or two sentence plain-English summary","pageHint":"short optional locator like 'Section 14.2'"}]}

Extract at most 30 clauses. If the text does not look like a contract at all,
return {"clauses":[]}.`;

function stripCodeFence(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed.replace(/^```(json)?/, "").replace(/```$/, "").trim();
  }
  return trimmed;
}

export async function extractClauses(contractText: string): Promise<ClauseExtractionResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set. Add it to your .env file (see .env.example).");
  }

  const client = new Groq({ apiKey });

  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.2,
    max_tokens: 4000,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Contract text:\n\n${contractText}` },
    ],
  });

  const rawText = completion.choices[0]?.message?.content;
  if (!rawText) {
    throw new Error("Model returned no content.");
  }

  const cleaned = stripCodeFence(rawText);

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch {
    throw new Error("Model response was not valid JSON.");
  }

  const result = ClauseExtractionSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new Error(`Model response failed validation: ${result.error.message}`);
  }

  return result.data;
}
