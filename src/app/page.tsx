"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Hero } from "@/components/Hero";
import { RecentAnswers } from "@/components/RecentAnswers";
import { YourQuestions } from "@/components/YourQuestions";
import { HowItWorks } from "@/components/HowItWorks";
import { AskQuestionSection } from "@/components/AskQuestionSection";
import { QuestionReaderModal } from "@/components/QuestionReaderModal";
import { AnonymousQuestion } from "@/types";
import { fetchPublicWisdomQuestions } from "@/services/api";
import { saveQuestionToLocalStorage } from "@/lib/storage";

export default function HomePage() {
  const [questions, setQuestions] = useState<AnonymousQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [selected, setSelected] = useState<AnonymousQuestion | null>(null);
  const [sentCount, setSentCount] = useState(0);

  const loadQuestions = useCallback(async () => {
    try {
      const result = await fetchPublicWisdomQuestions();
      setQuestions(result.questions);
      setUsingFallback(result.usedFallback);
    } catch (err) {
      console.warn("Could not load public answered questions:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refresh at a lower rate while visible, and once when returning from the background.
  useEffect(() => {
    loadQuestions();
    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") loadQuestions();
    };
    const intervalId = setInterval(refreshIfVisible, 60000);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [loadQuestions]);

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
      <RecentAnswers questions={questions} isLoading={isLoading} onSelectQuestion={setSelected} />
      {usingFallback && (
        <p id="questions-fallback-notice" role="status" className="site-wrap mt-6 text-center text-[15px] text-ink-2">
          We could not load the newest answers. These are a few from our collection.
        </p>
      )}
      <YourQuestions version={sentCount} onSelectQuestion={setSelected} />
      <HowItWorks />
      <AskQuestionSection onQuestionSubmitted={handleQuestionSubmitted} />
      <QuestionReaderModal question={selected} onClose={() => setSelected(null)} />
    </main>
  );
}
