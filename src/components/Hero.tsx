"use client";

import React from "react";
import Link from "next/link";
import { AnonymousQuestion } from "@/types";
import { POPULAR_STRUGGLE_TOPICS } from "@/lib/semanticSearch";
import { QuestionSearch } from "@/components/QuestionSearch";

interface HeroProps {
  questions: AnonymousQuestion[];
  onSelectQuestion: (question: AnonymousQuestion) => void;
}

export function Hero({ questions, onSelectQuestion }: HeroProps) {
  return (
    <section id="hero-section" className="relative bg-gold pb-44 pt-12 text-center sm:pb-52 sm:pt-20 lg:pt-24">
      <div className="hero-sky absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="hero-light" />
      </div>

      <div className="site-wrap relative">
        <h1
          id="hero-title"
          className="site-rise mx-auto max-w-4xl text-[2.75rem] font-bold leading-[1.02] tracking-[-0.035em] sm:text-7xl lg:text-[5.5rem]"
        >
          What are you struggling with?
        </h1>
        <p
          id="hero-lead"
          className="site-rise mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink sm:mt-6 sm:text-xl"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          Read answers from our pastoral care team, or ask your own question without giving your name.
        </p>

        <div id="hero-search" className="site-rise relative z-20 mt-8 sm:mt-10" style={{ "--i": 2 } as React.CSSProperties}>
          <QuestionSearch questions={questions} onSelectQuestion={onSelectQuestion} />
        </div>

        <ul
          id="hero-topics"
          aria-label="Common topics"
          className="site-rise no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-auto sm:max-w-2xl sm:flex-wrap sm:justify-center sm:px-0"
          style={{ "--i": 3 } as React.CSSProperties}
        >
          {POPULAR_STRUGGLE_TOPICS.map((topic) => (
            <li key={topic.query} className="shrink-0">
              <Link
                href={`/questions?q=${encodeURIComponent(topic.query)}`}
                className="site-press inline-flex min-h-11 items-center rounded-full border border-ink/25 px-4 text-[15px] font-semibold hover:border-ink hover:bg-white/50"
              >
                {topic.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
