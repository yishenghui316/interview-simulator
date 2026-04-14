import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-opus-4-6";

let _client: Anthropic | null = null;

export function getClient(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to .env.local locally, or to your Vercel project's environment variables.",
    );
  }
  _client = new Anthropic({ apiKey });
  return _client;
}
