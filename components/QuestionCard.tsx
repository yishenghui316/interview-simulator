import type { Question } from "@/lib/types";

interface Props {
  question: Question;
  index: number;
  total: number;
}

const CATEGORY_LABEL: Record<Question["category"], string> = {
  behavioral: "Behavioral",
  case: "Case",
  situational: "Situational",
};

export default function QuestionCard({ question, index, total }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold uppercase tracking-wide text-accent-600">
          {CATEGORY_LABEL[question.category]} · {question.difficulty}
        </span>
        <span className="text-slate-500">
          Question {index + 1} of {total}
        </span>
      </div>
      <p className="mt-4 text-lg leading-relaxed text-slate-900">{question.prompt}</p>
    </div>
  );
}
