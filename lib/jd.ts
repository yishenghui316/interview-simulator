import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";

export interface ExtractedJd {
  title: string;
  text: string;
}

export class JdExtractError extends Error {
  status: number;
  constructor(message: string, status = 422) {
    super(message);
    this.status = status;
  }
}

const UA =
  "Mozilla/5.0 (compatible; InterviewSimulatorBot/1.0; +https://example.com)";

export function isSafeUrl(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return false;
  const host = u.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host.endsWith(".localhost") ||
    host.startsWith("127.") ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    return false;
  }
  return true;
}

export async function extractJdFromUrl(url: string): Promise<ExtractedJd> {
  if (!isSafeUrl(url)) {
    throw new JdExtractError("URL is not a valid public http(s) address.", 400);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: controller.signal,
    });
  } catch (err) {
    throw new JdExtractError(
      `Could not fetch the URL (${(err as Error).message}). Try pasting the job description text instead.`,
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    throw new JdExtractError(
      `The URL returned ${res.status}. Many job sites (LinkedIn, Indeed) block automated fetching — paste the job description text instead.`,
    );
  }

  const html = await res.text();
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const article = reader.parse();

  const text = (article?.textContent ?? "").replace(/\s+\n/g, "\n").trim();
  if (text.length < 200) {
    throw new JdExtractError(
      "Couldn't extract enough text from this page. Paste the job description text instead.",
    );
  }

  return {
    title: article?.title ?? "",
    text,
  };
}
