import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));
const rootEnvPath = resolve(currentDir, "../../../.env");

dotenv.config({ path: rootEnvPath });
dotenv.config();

function resolveAiProvider(value: string | undefined): "groq" | "openai" {
  if (value === "groq" || value === "openai") {
    return value;
  }

  return process.env.GROQ_API_KEY ? "groq" : "openai";
}

const aiProvider = resolveAiProvider(process.env.AI_PROVIDER?.trim().toLowerCase());
const aiApiKey = aiProvider === "groq" ? process.env.GROQ_API_KEY : process.env.OPENAI_API_KEY;
const aiBaseUrl = process.env.AI_BASE_URL ?? (aiProvider === "groq" ? "https://api.groq.com/openai/v1" : undefined);
const aiModel =
  process.env.AI_MODEL ??
  (aiProvider === "groq" ? "llama-3.1-8b-instant" : process.env.OPENAI_MODEL ?? "gpt-4.1-mini");

const required = [
  "CLIENT_URL",
  "MONGODB_URI",
  "JWT_SECRET"
] as const;

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT ?? 5000),
  clientUrls: (process.env.CLIENT_URL as string)
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
  mongodbUri: process.env.MONGODB_URI as string,
  jwtSecret: process.env.JWT_SECRET as string,
  aiProvider,
  aiApiKey,
  aiBaseUrl,
  aiModel
};
