import OpenAI from "openai";
import { env } from "../config/env.js";
import type { ParsedJobInsights } from "../types/application.js";
import { AppError } from "../utils/app-error.js";
import { asStringArray } from "../utils/validators.js";

const systemPrompt = `
You extract structured hiring insights from raw job descriptions.
Return strict JSON with these keys only:
company, role, requiredSkills, niceToHaveSkills, seniority, location, resumeSuggestions

Rules:
- company and role must be concise strings
- requiredSkills and niceToHaveSkills must be arrays of strings
- seniority and location must be strings
- resumeSuggestions must contain 3 to 5 specific bullet points tailored to the role
- If a field is unclear, use an empty string or empty array
- Never wrap the JSON in markdown
`.trim();

let cachedClient: OpenAI | null = null;

function getClient(): OpenAI {
  if (!env.aiApiKey) {
    const missingKeyMessage =
      env.aiProvider === "groq"
        ? "Groq API key is missing. Add GROQ_API_KEY to your environment."
        : "OpenAI API key is missing. Add OPENAI_API_KEY to your environment.";

    throw new AppError(missingKeyMessage, 500);
  }

  if (!cachedClient) {
    cachedClient = new OpenAI({
      apiKey: env.aiApiKey,
      ...(env.aiBaseUrl ? { baseURL: env.aiBaseUrl } : {})
    });
  }

  return cachedClient;
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePayload(value: unknown): ParsedJobInsights {
  if (!value || typeof value !== "object") {
    throw new AppError("AI returned an unexpected payload.", 502);
  }

  const raw = value as Record<string, unknown>;
  const suggestions = asStringArray(raw.resumeSuggestions).slice(0, 5);

  if (suggestions.length < 3) {
    throw new AppError("AI did not return enough resume suggestions.", 502);
  }

  return {
    company: readString(raw.company),
    role: readString(raw.role),
    requiredSkills: asStringArray(raw.requiredSkills),
    niceToHaveSkills: asStringArray(raw.niceToHaveSkills),
    seniority: readString(raw.seniority),
    location: readString(raw.location),
    resumeSuggestions: suggestions
  };
}

export async function parseJobDescription(jobDescription: string): Promise<ParsedJobInsights> {
  const client = getClient();

  const completion = await client.chat.completions.create({
    model: env.aiModel,
    response_format: { type: "json_object" },
    temperature: 0.4,
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Parse this job description and tailor resume bullets for it:\n\n${jobDescription}`
      }
    ]
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new AppError("AI returned an empty response.", 502);
  }

  try {
    const parsed = JSON.parse(content) as unknown;
    return normalizePayload(parsed);
  } catch {
    throw new AppError("Failed to parse AI response as JSON.", 502);
  }
}
