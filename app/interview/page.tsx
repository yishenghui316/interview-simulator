"use client";

import Link from "next/link";
import { useState } from "react";
import SetupForm, { type SetupValues } from "@/components/SetupForm";
import QuestionCard from "@/components/QuestionCard";
import AnswerInput from "@/components/AnswerInput";
import FeedbackPanel from "@/components/FeedbackPanel";
import SessionSummary from "@/components/SessionSummary";
import type { Question, SessionEntry } from "@/lib/types";

type Phase = "setup" | "loading" | "answering" | "feedback" | "summary";

export default function InterviewPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [entries, setEntries] = useState<SessionEntry[]>([]);
  const [feedbackText, setFeedbackText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingAnswer, setPendingAnswer] = useState<{
    text?: string;
    choiceIndex?: number;
  } | null>(null);
  const [jobDescription, setJobDescription] = useState<string | undefined>(undefined);

  const current = questions[index];

  async function handleSetup(values: SetupValues) {
    setPhase("loading");
    setError(null);
    setJobDescription(values.jobDescription);

    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? `Request failed (${res.status})`);
      }
      setQuestions(data.questions);
      setIndex(0);
      setEntries([]);
      setPhase("answering");
    } catch (err) {
      setError((err as Error).message);
      setPhase("setup");
    }
  }

  async function handleAnswer(answer: { text?: string; choiceIndex?: number }) {
    if (!current) return;
    setPendingAnswer(answer);
    setPhase("feedback");
    setFeedbackText("");
    setStreaming(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: current,
          answerText: answer.text,
          choiceIndex: answer.choiceIndex,
          jobDescription,
        }),
      });

      if (!res.ok || !res.body) {
        const txt = await res.text();
        throw new Error(txt || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setFeedbackText(acc);
      }
      acc += decoder.decode();
      setFeedbackText(acc);
    } catch (err) {
      setFeedbackText(
        (prev) => prev + `\n\n_Error: ${(err as Error).message}_`,
      );
    } finally {
      setStreaming(false);
    }
  }

  function handleNext() {
    if (!current || !pendingAnswer) return;
    const entry: SessionEntry = {
      question: current,
      answerText: pendingAnswer.text,
      choiceIndex: pendingAnswer.choiceIndex,
      feedback: feedbackText,
    };
    const newEntries = [...entries, entry];
    setEntries(newEntries);
    setPendingAnswer(null);
    setFeedbackText("");
    if (index + 1 >= questions.length) {
      setPhase("summary");
    } else {
      setIndex(index + 1);
      setPhase("answering");
    }
  }

  function handleRestart() {
    setPhase("setup");
    setQuestions([]);
    setIndex(0);
    setEntries([]);
    setFeedbackText("");
    setPendingAnswer(null);
    setJobDescription(undefined);
    setError(null);
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <nav className="mb-8 flex items-center justify-between text-sm">
        <Link
          href="/"
          className="text-slate-500 transition hover:text-slate-900"
        >
          ← Home
        </Link>
        {phase !== "setup" && phase !== "summary" && (
          <button
            type="button"
            onClick={handleRestart}
            className="text-slate-500 transition hover:text-slate-900"
          >
            Reset session
          </button>
        )}
      </nav>

      {phase === "setup" && (
        <div className="space-y-6">
          <header>
            <h1 className="text-2xl font-semibold text-slate-900">
              Set up your session
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pick a category, difficulty, and (optionally) tailor questions to a
              specific role.
            </p>
          </header>
          <SetupForm onSubmit={handleSetup} error={error} />
        </div>
      )}

      {phase === "loading" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-soft">
          <p className="text-sm text-slate-600">Generating questions…</p>
          <p className="mt-1 text-xs text-slate-400">
            Claude is drafting role-aware prompts.
          </p>
        </div>
      )}

      {(phase === "answering" || phase === "feedback") && current && (
        <div className="space-y-6">
          <QuestionCard
            question={current}
            index={index}
            total={questions.length}
          />

          {phase === "answering" && (
            <AnswerInput question={current} onSubmit={handleAnswer} />
          )}

          {phase === "feedback" && (
            <>
              <FeedbackPanel text={feedbackText} isStreaming={streaming} />
              {!streaming && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-600 px-5 py-3 text-sm font-medium text-white shadow-soft transition hover:bg-accent-700"
                  >
                    {index + 1 >= questions.length
                      ? "Finish session →"
                      : "Next question →"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {phase === "summary" && (
        <SessionSummary entries={entries} onRestart={handleRestart} />
      )}
    </main>
  );
}
