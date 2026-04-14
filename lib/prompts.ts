import type { Difficulty, Question, QuestionCategory } from "./types";

const CATEGORY_GUIDANCE: Record<QuestionCategory, string> = {
  behavioral:
    "Behavioral questions ask the candidate to recount a past experience. They are best answered with the STAR framework (Situation, Task, Action, Result). Phrase questions like 'Tell me about a time when...' or 'Describe a situation where...'.",
  case:
    "Open-ended case questions ask the candidate to reason through a business, product, or technical scenario out loud. They test structure, prioritization, and clarity of thinking. Phrase questions like 'How would you approach...' or 'A client wants to... walk me through your analysis.'.",
  situational:
    "Situational judgment questions present a hypothetical workplace dilemma and ask what the candidate would do and why. They test judgment, stakeholder awareness, and tradeoffs. Phrase questions like 'You are a [role]. [Scenario]. What do you do?'.",
};

const DIFFICULTY_GUIDANCE: Record<Difficulty, string> = {
  easy: "Suitable for entry-level interviews. Single-axis, common scenarios, well-known frameworks apply directly.",
  medium: "Suitable for mid-level interviews. Multiple stakeholders or constraints, some ambiguity, requires explicit prioritization.",
  hard: "Suitable for senior or staff-level interviews. High ambiguity, conflicting stakeholders, second-order effects, requires articulating tradeoffs and assumptions explicitly.",
};

function profileBlock(profile: string): string {
  if (!profile) return "";
  return `\n\n<user_profile>\nThe candidate has shared this background. Tailor your output to their industry, experience level, and goals; reference their stated skills or projects when relevant.\n\n${profile}\n</user_profile>`;
}

function jdBlock(jobDescription?: string): string {
  if (!jobDescription || !jobDescription.trim()) return "";
  // Truncate aggressively — JDs can be huge.
  const trimmed = jobDescription.trim().slice(0, 6000);
  return `\n\n<job_description>\nThe candidate is preparing for this specific role. Tailor questions/feedback to the responsibilities, required skills, and seniority implied by this posting.\n\n${trimmed}\n</job_description>`;
}

export function buildQuestionsSystem(profile: string): string {
  return `You are an expert interview coach who designs realistic, high-signal interview questions. You write questions a real hiring manager would ask — concrete, role-relevant, and free of cliché.${profileBlock(profile)}`;
}

export function buildQuestionsUser(args: {
  category: QuestionCategory;
  difficulty: Difficulty;
  count: number;
  jobDescription?: string;
}): string {
  const { category, difficulty, count, jobDescription } = args;
  return `Generate ${count} interview question(s).

Category: ${category}
${CATEGORY_GUIDANCE[category]}

Difficulty: ${difficulty}
${DIFFICULTY_GUIDANCE[difficulty]}${jdBlock(jobDescription)}

For each question, also produce:
- A "rubric": 3–5 short bullet strings describing the key points an excellent answer would cover.
- "choices": exactly 4 plausible multiple-choice options the candidate could pick if they prefer not to write a free-form answer. Exactly one option must be marked "isBest": true. The other three should be plausible but flawed (incomplete, missing a key consideration, or a common anti-pattern). Each option text should be 1–2 sentences.

Respond with JSON ONLY — no prose, no markdown fences. Use this exact shape:

{
  "questions": [
    {
      "prompt": "string",
      "rubric": ["string", "string", "string"],
      "choices": [
        { "text": "string", "isBest": false },
        { "text": "string", "isBest": true },
        { "text": "string", "isBest": false },
        { "text": "string", "isBest": false }
      ]
    }
  ]
}`;
}

export function buildFeedbackSystem(profile: string): string {
  return `You are an expert interview coach giving warm, specific, actionable feedback. You are concrete: you quote or paraphrase what the candidate actually said, and you point to specific gaps rather than generic advice. You never invent details the candidate did not provide.${profileBlock(profile)}`;
}

export function buildFeedbackUser(args: {
  question: Question;
  answerText?: string;
  choiceIndex?: number;
  jobDescription?: string;
}): string {
  const { question, answerText, choiceIndex, jobDescription } = args;

  const answerBlock =
    typeof choiceIndex === "number"
      ? `The candidate selected multiple-choice option #${choiceIndex + 1}:\n"${question.choices[choiceIndex]?.text ?? "(unknown)"}"\n\n(For reference, the option judged best was: "${question.choices.find((c) => c.isBest)?.text ?? "(none marked)"}").`
      : `The candidate's free-form answer:\n"""\n${(answerText ?? "").trim() || "(empty answer)"}\n"""`;

  const rubricBlock = question.rubric.length
    ? `\n\n<rubric>\nKey points an excellent answer would cover:\n- ${question.rubric.join("\n- ")}\n</rubric>`
    : "";

  const categorySpecific =
    question.category === "behavioral"
      ? `\n\nThis is a BEHAVIORAL question. Your feedback MUST include a "STAR breakdown" section that scores each of Situation, Task, Action, Result on a 1–5 scale with a one-sentence justification each. If the candidate skipped multiple-choice, evaluate the option's STAR coverage instead.`
      : question.category === "case"
        ? `\n\nThis is an OPEN-ENDED CASE question. Evaluate structure, stated assumptions, prioritization, and clarity of reasoning.`
        : `\n\nThis is a SITUATIONAL JUDGMENT question. Evaluate stakeholder awareness, tradeoff articulation, and the candidate's reasoning for their chosen action.`;

  return `Evaluate this interview answer.

<question>
${question.prompt}
</question>${rubricBlock}${jdBlock(jobDescription)}

${answerBlock}${categorySpecific}

Respond in markdown using EXACTLY these section headings, in this order:

## Strengths
3–5 bullets. Be specific — quote or paraphrase what the candidate said.

## Missed key points
3–5 bullets covering important things the candidate did not address. Tie each to the rubric or the role.
${question.category === "behavioral" ? "\n## STAR breakdown\n- **Situation** (n/5): ...\n- **Task** (n/5): ...\n- **Action** (n/5): ...\n- **Result** (n/5): ...\n" : ""}
## Suggested improved answer outline
A short bulleted outline (5–8 bullets) the candidate could use to deliver a stronger version next time. Do NOT write the full answer for them — just the outline.

Keep the entire response under ~400 words. Be encouraging but honest.`;
}
