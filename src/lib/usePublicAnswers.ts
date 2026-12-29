"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnonymousQuestion } from "@/types";
import { fetchPublicAnswers } from "@/services/api";

const REFRESH_MS = 60000;
const RETRY_MS = [2000, 4000, 8000, 15000];
const DELAYED_AFTER_MS = 8000;
const NO_ANSWERS: AnonymousQuestion[] = [];

/**
 * Loads the public answers and keeps trying until it has them. Once answers are on
 * screen a failed refresh never removes them. Only real answers are ever returned:
 * while there are none, `isDelayed` says when to tell the visitor.
 */
export function usePublicAnswers({ keepFresh = false }: { keepFresh?: boolean } = {}) {
  const [answers, setAnswers] = useState<AnonymousQuestion[] | null>(null);
  const [isTakingLong, setIsTakingLong] = useState(false);
  const [isTrying, setIsTrying] = useState(true);
  const loadRef = useRef<() => void>(() => undefined);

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
        if (!stopped) {
          setIsTrying(false);
          if (!isDone) timer = setTimeout(loadIfVisible, nextInMs);
        }
      }
    };

    const loadAgain = () => {
      setIsTrying(true);
      load();
    };

    // A hidden tab makes no requests. It catches up when the visitor returns.
    const loadIfVisible = () => {
      if (!isDone && document.visibilityState === "visible") loadAgain();
    };

    load();
    loadRef.current = loadAgain;
    const delayTimer = setTimeout(() => setIsTakingLong(true), DELAYED_AFTER_MS);
    document.addEventListener("visibilitychange", loadIfVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(delayTimer);
      document.removeEventListener("visibilitychange", loadIfVisible);
    };
  }, [keepFresh]);

  const tryNow = useCallback(() => loadRef.current(), []);
  const isLoading = answers === null;
  return { questions: answers ?? NO_ANSWERS, isLoading, isDelayed: isLoading && isTakingLong, isTrying, tryNow };
}
