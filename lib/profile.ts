import { promises as fs } from "node:fs";
import path from "node:path";

let _cached: { value: string; mtimeMs: number } | null = null;

/**
 * Reads CLAUDE.md from the project root and returns its trimmed contents.
 * Returns an empty string if the file is missing or empty.
 * Cached in-memory but invalidated when the file's mtime changes (handy in dev).
 */
export async function readProfile(): Promise<string> {
  const filePath = path.join(process.cwd(), "CLAUDE.md");
  try {
    const stat = await fs.stat(filePath);
    if (_cached && _cached.mtimeMs === stat.mtimeMs) return _cached.value;
    const raw = await fs.readFile(filePath, "utf8");
    const value = raw.trim();
    _cached = { value, mtimeMs: stat.mtimeMs };
    return value;
  } catch {
    return "";
  }
}
