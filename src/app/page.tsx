"use client";

import React, { useEffect, useState } from "react";
import { Hero } from "@/components/Hero";
import { RecentAnswers } from "@/components/RecentAnswers";
import { AnswersLoading } from "@/components/AnswersLoading";
import { YourQuestions } from "@/components/YourQuestions";
import { HowItWorks } from "@/components/HowItWorks";
import { AskQuestionSection } from "@/components/AskQuestionSection";
import { QuestionReaderModal } from "@/components/QuestionReaderModal";
import { AnonymousQuestion } from "@/types";
import { usePublicAnswers } from "@/lib/usePublicAnswers";
import { saveQuestionToLocalStorage } from "@/lib/storage";

export default function HomePage() {
  const { questions, isLoading, isDelayed, isTrying, tryNow } = usePublicAnswers({ keepFresh: true });
  const [selected, setSelected] = useState<AnonymousQuestion | null>(null);
  const [sentCount, setSentCount] = useState(0);

  // Older shared links open the form with ?ask.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("ask")) {
      document.getElementById("ask-question-section")?.scrollIntoView();
    }
  }, []);

  const handleQuestionSubmitted = (created: AnonymousQuestion) => {
    saveQuestionToLocalStorage(created);
    setSentCount((count) => count + 1);
  };

  return (
    <main id="main" className="flex-1">
      <Hero questions={questions} onSelectQuestion={setSelected} />
      {isLoading ? (
        <section id="recent-answers-loading" aria-label="Recently answered" className="site-wrap">
          <AnswersLoading layout="cards" isDelayed={isDelayed} isTrying={isTrying} onTryNow={tryNow} />
        </section>
      ) : (
        <RecentAnswers questions={questions} onSelectQuestion={setSelected} />
      )}
      <YourQuestions version={sentCount} onSelectQuestion={setSelected} />
      <HowItWorks />
      <AskQuestionSection onQuestionSubmitted={handleQuestionSubmitted} />
      <QuestionReaderModal question={selected} onClose={() => setSelected(null)} />
    </main>
  );
}
