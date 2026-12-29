import React from "react";
import { AnonymousQuestion } from "@/types";

/** The answer itself, set for reading rather than scanning. */
export function AnswerBody({ question }: { question: AnonymousQuestion }) {
  return (
    <div className="answer-body">
      <p className="max-w-[65ch] whitespace-pre-wrap text-[17px] leading-[1.75] text-ink">
        {question.answer || "This question is still waiting for an answer."}
      </p>
      {question.answer && (
        <p className="mt-5 text-[15px] text-ink-3">
          Answered by <span className="font-semibold text-ink-2">{question.assignedCounselor || "the pastoral care team"}</span>
        </p>
      )}
    </div>
  );
}
