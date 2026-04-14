"use client";

import { useState } from "react";
import type { Question } from "@/lib/types";

interface Props {
  question: Question;
  disabled?: boolean;
  onSubmit: (answer: { text?: string; choiceIndex?: number }) => void;
}

export default function AnswerInput({ question, disabled, onSubmit }: Props) {
  const [mode, setMode] = useState<"text" | "choice">("text");
  const [text, setText] = useState("");
  const [choiceIndex, setChoiceIndex] = useState<number | null>(null);

  const canSubmit =
    !disabled &&
    ((mode === "text" && text.trim().length > 0) ||
      (mode === "choice" && choiceIndex !== null));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    if (mode === "text") onSubmit({ text: text.trim() });
    else onSubmit({ choiceIndex: choiceIndex! });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
        {(["text", "choice"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg px-3 py-1.5 text-sm transition ${
              mode === m
                ? "bg-accent-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {m === "text" ? "Free-form answer" : "Multiple choice"}
          </button>
        ))}
      </div>

      {mode === "text" ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your answer. For behavioral questions, structure with Situation, Task, Action, Result."
          rows={8}
          disabled={disabled}
          className="block w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed focus:border-accent-600 focus:outline-none focus:ring-1 focus:ring-accent-600 disabled:bg-slate-50"
        />
      ) : (
        <div className="space-y-2">
          {question.choices.map((c, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setChoiceIndex(i)}
              disabled={disabled}
              className={`block w-full rounded-2xl border p-4 text-left text-sm leading-relaxed transition ${
                choiceIndex === i
                  ? "border-accent-600 bg-accent-50 ring-1 ring-accent-600"
                  : "border-slate-200 bg-white hover:border-slate-300"
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <span className="mr-2 font-semibold text-slate-500">
                {String.fromCharCode(65 + i)}.
              </span>
              {c.text}
            </button>
          ))}
        </div>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-3 text-sm font-medium text-white shadow-soft transition hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Submit answer →
      </button>
    </form>
  );
}
