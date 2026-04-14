"use client";

import { useState } from "react";
import type { Difficulty, QuestionCategory } from "@/lib/types";

export interface SetupValues {
  category: QuestionCategory;
  difficulty: Difficulty;
  count: number;
  jobDescription?: string;
}

interface Props {
  onSubmit: (values: SetupValues) => void;
  disabled?: boolean;
  error?: string | null;
}

const CATEGORIES: { value: QuestionCategory; label: string; hint: string }[] = [
  { value: "behavioral", label: "Behavioral", hint: "STAR-method stories" },
  { value: "case", label: "Open-ended case", hint: "Reason out loud" },
  { value: "situational", label: "Situational", hint: "Hypothetical dilemmas" },
];

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

export default function SetupForm({ onSubmit, disabled, error }: Props) {
  const [category, setCategory] = useState<QuestionCategory>("behavioral");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [count, setCount] = useState(3);
  const [jdMode, setJdMode] = useState<"none" | "text" | "url">("none");
  const [jdText, setJdText] = useState("");
  const [jdUrl, setJdUrl] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setExtractError(null);

    let jobDescription: string | undefined;
    if (jdMode === "text" && jdText.trim()) {
      jobDescription = jdText.trim();
    } else if (jdMode === "url" && jdUrl.trim()) {
      setExtracting(true);
      try {
        const res = await fetch("/api/extract-jd", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: jdUrl.trim() }),
        });
        const data = await res.json();
        if (!res.ok) {
          setExtractError(data.error ?? "Failed to extract URL.");
          setExtracting(false);
          return;
        }
        jobDescription = data.text;
      } catch (err) {
        setExtractError(
          `Network error: ${(err as Error).message}. Try pasting the JD text instead.`,
        );
        setExtracting(false);
        return;
      }
      setExtracting(false);
    }

    onSubmit({ category, difficulty, count, jobDescription });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Question type
        </label>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={`rounded-xl border p-3 text-left transition ${
                category === c.value
                  ? "border-accent-600 bg-accent-50 ring-1 ring-accent-600"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="text-sm font-medium text-slate-900">{c.label}</div>
              <div className="mt-0.5 text-xs text-slate-500">{c.hint}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Difficulty
          </label>
          <div className="mt-2 inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setDifficulty(d.value)}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  difficulty === d.value
                    ? "bg-accent-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="count"
            className="text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Number of questions
          </label>
          <input
            id="count"
            type="number"
            min={1}
            max={10}
            value={count}
            onChange={(e) =>
              setCount(Math.max(1, Math.min(10, parseInt(e.target.value || "1", 10))))
            }
            className="mt-2 block w-32 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent-600 focus:outline-none focus:ring-1 focus:ring-accent-600"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Tailor to a job (optional)
        </label>
        <div className="mt-2 inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {(["none", "text", "url"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setJdMode(m);
                setExtractError(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-sm transition ${
                jdMode === m
                  ? "bg-accent-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {m === "none" ? "No JD" : m === "text" ? "Paste text" : "Paste URL"}
            </button>
          ))}
        </div>

        {jdMode === "text" && (
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the job description here…"
            rows={6}
            className="mt-3 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent-600 focus:outline-none focus:ring-1 focus:ring-accent-600"
          />
        )}
        {jdMode === "url" && (
          <div className="mt-3 space-y-2">
            <input
              type="url"
              value={jdUrl}
              onChange={(e) => setJdUrl(e.target.value)}
              placeholder="https://jobs.example.com/posting/12345"
              className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-accent-600 focus:outline-none focus:ring-1 focus:ring-accent-600"
            />
            <p className="text-xs text-slate-500">
              Public postings (Greenhouse, Lever, company career pages) usually work.
              LinkedIn / Indeed often block automated fetches — paste text instead in
              that case.
            </p>
            {extractError && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {extractError}
              </p>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>
      )}

      <button
        type="submit"
        disabled={disabled || extracting}
        className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-3 text-sm font-medium text-white shadow-soft transition hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {extracting ? "Extracting JD…" : disabled ? "Generating…" : "Generate questions →"}
      </button>
    </form>
  );
}
