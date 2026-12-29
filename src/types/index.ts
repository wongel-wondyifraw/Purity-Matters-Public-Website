export interface AnonymousQuestion {
  id: number;
  referenceNumber: string;
  category: string;
  question: string;
  status: "pending" | "answered" | "archived";
  answer?: string | null;
  answeredAt?: string | null;
  assignedCounselor?: string | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt?: string;
}

/** A question looked up by number. It carries text only once its answer is published. */
export type QuestionStatusUpdate = Pick<AnonymousQuestion, "id" | "status"> & Partial<AnonymousQuestion>;

export interface MyQuestionEntry {
  id: number;
  referenceNumber: string;
  category: string;
  question: string;
  submittedAt: string;
  status: "pending" | "answered" | "archived";
  answer?: string | null;
  answeredAt?: string | null;
  assignedCounselor?: string | null;
}

export type QuestionCategory =
  | "Habitual Triggers"
  | "Guilt & Shame"
  | "Relationships & Boundaries"
  | "Inner Healing & Trauma"
  | "Spiritual Warfare"
  | "General Inquiry"
  | "Other";

export const QUESTION_CATEGORIES: QuestionCategory[] = [
  "Habitual Triggers",
  "Guilt & Shame",
  "Relationships & Boundaries",
  "Inner Healing & Trauma",
  "Spiritual Warfare",
  "General Inquiry",
  "Other",
];

