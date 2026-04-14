import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getClient, MODEL } from "@/lib/anthropic";
import { readProfile } from "@/lib/profile";
import { buildFeedbackSystem, buildFeedbackUser } from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

const ChoiceSchema = z.object({
  text: z.string(),
  isBest: z.boolean(),
});

const QuestionSchema = z.object({
  id: z.string(),
  category: z.enum(["behavioral", "case", "situational"]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  prompt: z.string(),
  rubric: z.array(z.string()),
  choices: z.array(ChoiceSchema),
});

const BodySchema = z
  .object({
    question: QuestionSchema,
    answerText: z.string().max(10_000).optional(),
    choiceIndex: z.number().int().min(0).max(3).optional(),
    jobDescription: z.string().max(20_000).optional(),
  })
  .refine(
    (v) =>
      (typeof v.choiceIndex === "number") ||
      (typeof v.answerText === "string" && v.answerText.trim().length > 0),
    { message: "Provide either an answerText or a choiceIndex." },
  );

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

  const client = getClient();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const msgStream = client.messages.stream({
          model: MODEL,
          max_tokens: 1500,
          system: buildFeedbackSystem(profile),
          messages: [{ role: "user", content: buildFeedbackUser(parsed) }],
        });

        msgStream.on("text", (chunk: string) => {
          controller.enqueue(encoder.encode(chunk));
        });

        await msgStream.finalMessage();
        controller.close();
      } catch (err) {
        const message = `\n\n_Error generating feedback: ${(err as Error).message}_`;
        controller.enqueue(encoder.encode(message));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
