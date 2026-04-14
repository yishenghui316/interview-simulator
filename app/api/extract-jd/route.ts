import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { extractJdFromUrl, JdExtractError } from "@/lib/jd";

export const runtime = "nodejs";
export const maxDuration = 30;

const BodySchema = z.object({
  url: z.string().url().max(2000),
});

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

  try {
    const result = await extractJdFromUrl(parsed.url);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof JdExtractError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Unexpected error extracting URL", detail: (err as Error).message },
      { status: 500 },
    );
  }
}
