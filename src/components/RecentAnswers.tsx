"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnonymousQuestion } from "@/types";

interface RecentAnswersProps {
  questions: AnonymousQuestion[];
  isLoading: boolean;
  onSelectQuestion: (question: AnonymousQuestion) => void;
}

export function RecentAnswers({ questions, isLoading, onSelectQuestion }: RecentAnswersProps) {
  if (!isLoading && questions.length === 0) return null;

  return (
    <section id="recent-answers" aria-label="Recently answered" className="site-wrap relative z-10 -mt-32 sm:-mt-36">
      <div id="recent-answers-grid" className="grid gap-4 md:grid-cols-3">
        {isLoading
          ? [0, 1, 2].map((item) => (
              <div key={item} className="h-56 rounded-3xl bg-white p-6 shadow-card" aria-hidden="true">
                <div className="h-4 w-24 rounded-full bg-canvas" />
                <div className="mt-5 h-5 w-full rounded-full bg-canvas" />
                <div className="mt-2.5 h-5 w-2/3 rounded-full bg-canvas" />
              </div>
            ))
          : questions.slice(0, 3).map((question, index) => (
              <article
                key={question.id}
                className="site-rise"
                style={{ "--i": index + 4 } as React.CSSProperties}
              >
                <button
                  type="button"
                  onClick={() => onSelectQuestion(question)}
                  className="site-press group flex h-full w-full flex-col rounded-3xl bg-white p-6 text-left shadow-card hover:-translate-y-1 hover:shadow-lift sm:min-h-60"
                >
                  <span className="text-sm font-medium text-ink-3">{question.category}</span>
                  <span className="mt-2 line-clamp-3 text-lg font-bold leading-snug tracking-tight">{question.question}</span>
                  <span className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-ink-2">{question.answer}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[15px] font-semibold">
                    <span>Read the answer</span>
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </button>
              </article>
            ))}
      </div>

      {!isLoading && (
        <div id="recent-answers-more" className="mt-6 text-center">
          <Link
            href="/questions"
            id="btn-lead-all-questions"
            className="site-press group inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/25 px-6 font-semibold hover:border-ink hover:bg-white"
          >
            <span>See all {questions.length} answers</span>
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}
