"use client";

import React from "react";

interface AnswersLoadingProps {
  /** Matches what will replace it: the home page cards or the Answers page list. */
  layout: "cards" | "list";
  isDelayed?: boolean;
  isTrying?: boolean;
  onTryNow?: () => void;
}

// Line lengths differ so the placeholders look like real questions.
const CARDS = [
  { question: ["94%", "58%"], answer: ["100%", "91%", "46%"] },
  { question: ["86%", "72%"], answer: ["96%", "100%", "62%"] },
  { question: ["97%", "41%"], answer: ["100%", "88%", "71%"] },
];
const ROWS = ["64%", "82%", "49%", "73%", "57%"];

/** One line of writing. `step` is its turn, so the lines follow each other. */
function WrittenLine({ width, step, className }: { width: string; step: number; className: string }) {
  return (
    <span className={`answer-line ${className}`} style={{ width, "--step": step } as React.CSSProperties}>
      <span className="answer-ink" />
    </span>
  );
}

/**
 * Answers being written, shown until the real ones arrive. It stays on screen while the
 * page keeps trying, and after a while it says why nothing has loaded yet.
 */
export function AnswersLoading({ layout, isDelayed = false, isTrying = true, onTryNow }: AnswersLoadingProps) {
  return (
    <div id="answers-loading">
      <p role="status" className={layout === "list" && !isDelayed ? "mb-3 text-[15px] text-ink-3" : "sr-only"}>
        {isDelayed ? "The answers are taking longer than usual. We keep trying." : "Loading answers"}
      </p>

      <div className="site-expand" data-open={isDelayed}>
        <div>
          <div id="answers-delayed" className="flex flex-col items-start gap-4 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight">The answers are taking longer than usual</h2>
              <p className="mt-1 leading-relaxed text-ink-2">
                Our server is busy. We keep trying, and they will appear here by themselves.
              </p>
            </div>
            <button
              type="button"
              id="btn-try-answers-now"
              onClick={onTryNow}
              aria-disabled={isTrying}
              className="site-press inline-flex min-h-12 min-w-36 shrink-0 items-center justify-center rounded-full border border-ink/25 px-6 font-semibold hover:border-ink aria-disabled:cursor-default aria-disabled:text-ink-3 aria-disabled:hover:border-ink/25"
            >
              {isTrying ? "Trying again" : "Try now"}
            </button>
          </div>
        </div>
      </div>

      {layout === "cards" ? (
        <div id="answers-loading-cards" className="grid gap-4 md:grid-cols-3" aria-hidden="true">
          {CARDS.map((card, index) => (
            <div key={index} className="site-rise" style={{ "--i": index + 4 } as React.CSSProperties}>
              <div
                className="answer-draft min-h-56 rounded-3xl bg-white p-6 shadow-card sm:min-h-60"
                style={{ "--turn": index } as React.CSSProperties}
              >
                <WrittenLine width="6rem" step={0} className="h-3" />
                <WrittenLine width={card.question[0]} step={1} className="answer-line-bold mt-4 h-4" />
                <div className="answer-marked mt-3" style={{ width: card.question[1], "--step": 3 } as React.CSSProperties}>
                  <WrittenLine width="100%" step={2} className="answer-line-bold h-4" />
                </div>
                {card.answer.map((width, line) => (
                  <WrittenLine key={line} width={width} step={line + 4} className={line === 0 ? "mt-7 h-2.5" : "mt-3 h-2.5"} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div id="answers-loading-list" className="overflow-hidden rounded-3xl bg-white shadow-card" aria-hidden="true">
          {ROWS.map((width, index) => (
            <div
              key={width}
              className="answer-draft flex items-center justify-between gap-6 border-line px-5 py-6 not-first:border-t sm:px-8 sm:py-7"
              style={{ "--turn": index } as React.CSSProperties}
            >
              <div className="min-w-0 flex-1">
                <WrittenLine width="6rem" step={0} className="h-3" />
                <div className="answer-marked mt-4" style={{ width, "--step": 2 } as React.CSSProperties}>
                  <WrittenLine width="100%" step={1} className="answer-line-bold h-4" />
                </div>
              </div>
              <span className="size-5 shrink-0 rounded-full bg-canvas" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
