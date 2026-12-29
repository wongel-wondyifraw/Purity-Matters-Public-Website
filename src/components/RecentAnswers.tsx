"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnonymousQuestion } from "@/types";

interface RecentAnswersProps {
  questions: AnonymousQuestion[];
  onSelectQuestion: (question: AnonymousQuestion) => void;
}

export function RecentAnswers({ questions, onSelectQuestion }: RecentAnswersProps) {
  if (questions.length === 0) return null;

  return (
    <section id="recent-answers" aria-label="Recently answered" className="site-wrap">
      <div id="recent-answers-grid" className="grid gap-4 md:grid-cols-3">
        {questions.slice(0, 3).map((question, index) => (
          <article key={question.id} className="site-rise" style={{ "--i": index } as React.CSSProperties}>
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
    </section>
  );
}
