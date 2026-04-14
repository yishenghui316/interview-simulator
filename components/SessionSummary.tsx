"use client";

import ReactMarkdown from "react-markdown";
import type { SessionEntry } from "@/lib/types";

interface Props {
  entries: SessionEntry[];
  onRestart: () => void;
}

export default function SessionSummary({ entries, onRestart }: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <div className="text-xs font-semibold uppercase tracking-wide text-accent-600">
          Session complete
        </div>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">
          You answered {entries.length} question{entries.length === 1 ? "" : "s"}.
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Review your answers and feedback below. Your strongest stories often come from
          re-reading what you said and tightening the result.
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-3 text-sm font-medium text-white shadow-soft transition hover:bg-accent-700"
        >
          Start a new session →
        </button>
      </div>

      {entries.map((e, i) => (
        <div
          key={e.question.id}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
        >
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Question {i + 1} · {e.question.category} · {e.question.difficulty}
          </div>
          <p className="mt-2 text-base font-medium text-slate-900">
            {e.question.prompt}
          </p>

          <div className="mt-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Your answer
            </div>
            {typeof e.choiceIndex === "number" ? (
              <p className="mt-1 text-sm text-slate-700">
                <span className="font-semibold text-slate-500">
                  {String.fromCharCode(65 + e.choiceIndex)}.
                </span>{" "}
                {e.question.choices[e.choiceIndex]?.text}
              </p>
            ) : (
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                {e.answerText}
              </p>
            )}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Feedback
            </div>
            <div className="prose-feedback mt-1">
              <ReactMarkdown>{e.feedback}</ReactMarkdown>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
