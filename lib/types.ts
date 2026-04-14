export type QuestionCategory = "behavioral" | "case" | "situational";
export type Difficulty = "easy" | "medium" | "hard";

export interface Choice {
  text: string;
  isBest: boolean;
}

export interface Question {
  id: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  prompt: string;
  rubric: string[];
  choices: Choice[];
}

export interface SessionEntry {
  question: Question;
  answerText?: string;
  choiceIndex?: number;
  feedback: string;
}
