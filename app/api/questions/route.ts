import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getClient, MODEL } from "@/lib/anthropic";
import { readProfile } from "@/lib/profile";
import { buildQuestionsSystem, buildQuestionsUser } from "@/lib/prompts";
import type { Question } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const BodySchema = z.object({
  category: z.enum(["behavioral", "case", "situational"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  count: z.number().int().min(1).max(10),
  jobDescription: z.string().max(20_000).optional(),
});

const ChoiceSchema = z.object({
  text: z.string().min(1),
  isBest: z.boolean(),
});

const RawQuestionSchema = z.object({
  prompt: z.string().min(1),
  rubric: z.array(z.string().min(1)).min(1),
  choices: z.array(ChoiceSchema).length(4),
});

const RawResponseSchema = z.object({
  questions: z.array(RawQuestionSchema).min(1),
});

function extractJsonBlock(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) return trimmed;
  // Strip ```json fences if model returned them
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) return fence[1].trim();
  // Last resort: first { ... } block
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end > start) return trimmed.slice(start, end + 1);
  return trimmed;
}

export async function POST(req: NextRequest) {
  let parsed;
  try {
    parsed = BodySchema.parse(await req.json());
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid request body", detail: (err as Error).message },
      { status: 400 },
    );
  }

  let profile = "";
  try {
    profile = await readProfile();
  } catch {
    profile = "";
  }

  let textOut: string;
  try {
    const client = getClient();
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: buildQuestionsSystem(profile),
      messages: [{ role: "user", content: buildQuestionsUser(parsed) }],
    });
    textOut = msg.content
      .filter((b): b is { type: "text"; text: string } => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
  } catch (err) {
    return NextResponse.json(
      { error: "Anthropic API call failed", detail: (err as Error).message },
      { status: 502 },
    );
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(extractJsonBlock(textOut));
  } catch {
    return NextResponse.json(
      { error: "Model did not return valid JSON", raw: textOut.slice(0, 500) },
      { status: 502 },
    );
  }

  let rawValidated;
  try {
    rawValidated = RawResponseSchema.parse(rawJson);
  } catch (err) {
    return NextResponse.json(
      { error: "Model JSON failed schema validation", detail: (err as Error).message },
      { status: 502 },
    );
  }

  const questions: Question[] = rawValidated.questions.map((q, i) => ({
    id: `${Date.now()}-${i}`,
    category: parsed.category,
    difficulty: parsed.difficulty,
    prompt: q.prompt,
    rubric: q.rubric,
    choices: q.choices,
  }));

  return NextResponse.json({ questions });
}
