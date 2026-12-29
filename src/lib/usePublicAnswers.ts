"use client";

import { useEffect, useState } from "react";
import { AnonymousQuestion } from "@/types";
import { DEFAULT_PUBLIC_QUESTIONS } from "@/lib/defaultQuestions";
import { fetchPublicAnswers } from "@/services/api";

const REFRESH_MS = 60000;
const RETRY_MS = [2000, 4000, 8000, 15000];
const SHOW_SAMPLES_AFTER_MS = 8000;
const NO_ANSWERS: AnonymousQuestion[] = [];

/**
 * Loads the public answers and keeps trying until it has them. Once real answers are
 * on screen a failed refresh never replaces them. The built-in samples only appear
 * while nothing could be loaded yet, and give way as soon as the server responds.
 */
export function usePublicAnswers({ keepFresh = false }: { keepFresh?: boolean } = {}) {
  const [answers, setAnswers] = useState<AnonymousQuestion[] | null>(null);
  const [showSamples, setShowSamples] = useState(false);

  useEffect(() => {
    let stopped = false;
    let isRunning = false;
    let isDone = false;
    let failures = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      if (isRunning) return;
      isRunning = true;
      clearTimeout(timer);
      let nextInMs = REFRESH_MS;
      try {
        const loaded = await fetchPublicAnswers();
        if (stopped) return;
        failures = 0;
        isDone = !keepFresh;
        setAnswers(loaded);
      } catch (error) {
        if (stopped) return;
        console.warn("Could not load the public answers, trying again:", error);
        nextInMs = RETRY_MS[Math.min(failures, RETRY_MS.length - 1)];
        failures += 1;
      } finally {
        isRunning = false;
        if (!stopped && !isDone) timer = setTimeout(loadIfVisible, nextInMs);
      }
    };

    // A hidden tab makes no requests. It catches up when the visitor returns.
    const loadIfVisible = () => {
      if (!isDone && document.visibilityState === "visible") load();
    };

    load();
    const samplesTimer = setTimeout(() => setShowSamples(true), SHOW_SAMPLES_AFTER_MS);
    document.addEventListener("visibilitychange", loadIfVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(samplesTimer);
      document.removeEventListener("visibilitychange", loadIfVisible);
    };
  }, [keepFresh]);

  const usingSamples = answers === null && showSamples;
  return {
    questions: answers ?? (usingSamples ? DEFAULT_PUBLIC_QUESTIONS : NO_ANSWERS),
    isLoading: answers === null && !showSamples,
    usingSamples,
  };
}
