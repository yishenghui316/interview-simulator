"use client";

import ReactMarkdown from "react-markdown";

interface Props {
  text: string;
  isStreaming: boolean;
}

export default function FeedbackPanel({ text, isStreaming }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-accent-600">
          Feedback
        </span>
        {isStreaming && (
          <span className="text-xs text-slate-400">streaming…</span>
        )}
      </div>
      <div className={`prose-feedback ${isStreaming ? "streaming-caret" : ""}`}>
        {text.trim().length === 0 && isStreaming ? (
          <p className="text-sm text-slate-500">Thinking…</p>
        ) : (
          <ReactMarkdown>{text}</ReactMarkdown>
        )}
      </div>
    </div>
  );
}
