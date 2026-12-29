"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnonymousQuestion, MyQuestionEntry } from "@/types";
import { fetchMyQuestionsStatus } from "@/services/api";
import { getCachedMyQuestions, removeCachedQuestion, syncCachedQuestionsWithServer } from "@/lib/storage";

interface YourQuestionsProps {
  /** Changes when a question is sent, so the list is read again. */
  version: number;
  onSelectQuestion: (question: AnonymousQuestion) => void;
}

function toQuestion(entry: MyQuestionEntry): AnonymousQuestion {
  return { ...entry, isPublic: true, createdAt: entry.submittedAt };
}

/** Closed until asked for: other people may be able to see this screen. */
export function YourQuestions({ version, onSelectQuestion }: YourQuestionsProps) {
  const [entries, setEntries] = useState<MyQuestionEntry[]>([]);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    const cached = getCachedMyQuestions();
    setEntries(cached);
    if (cached.length === 0) return;

    fetchMyQuestionsStatus(cached.map((entry) => entry.id))
      .then((live) => {
        if (!isCurrent) return;
        setEntries(syncCachedQuestionsWithServer(live));
        // The care team can delete a question. Say so instead of promising an answer.
        const liveIds = new Set(live.map((question) => question.id));
        setRemovedIds(cached.filter((entry) => !liveIds.has(entry.id)).map((entry) => entry.id));
      })
      .catch(() => {
        // The saved copy stays on screen until the next visit.
      });
    return () => {
      isCurrent = false;
    };
  }, [version]);

  if (entries.length === 0) return null;
  const answered = entries.filter((entry) => entry.answer).length;

  return (
    <section id="your-questions" className="site-wrap pt-14">
      <div id="your-questions-card" className="rounded-3xl bg-white shadow-card">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="your-questions-list"
          onClick={() => setIsOpen((open) => !open)}
          className="flex min-h-18 w-full items-center justify-between gap-4 rounded-3xl px-5 py-4 text-left sm:px-7"
        >
          <span>
            <span className="block text-lg font-bold tracking-tight">Your questions</span>
            <span className="block text-[15px] text-ink-3">
              {answered} of {entries.length} answered. Saved on this device only.
            </span>
          </span>
          <ChevronDown
            className={`size-6 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        <div id="your-questions-list" className="site-expand" data-open={isOpen}>
          <ul>
            {entries.map((entry) => (
              <li key={entry.id} className="mx-5 border-t border-line py-4 sm:mx-7">
                <p className="line-clamp-3 font-semibold leading-snug">{entry.question}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-5">
                  {entry.answer ? (
                    <button
                      type="button"
                      onClick={() => onSelectQuestion(toQuestion(entry))}
                      className="inline-flex min-h-11 items-center font-semibold text-good underline underline-offset-4"
                    >
                      Read the answer
                    </button>
                  ) : (
                    <span className="inline-flex min-h-11 items-center text-ink-3">
                      {removedIds.includes(entry.id) ? "No longer with the care team" : "Waiting for an answer"}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setEntries(removeCachedQuestion(entry.id))}
                    className="inline-flex min-h-11 items-center text-ink-3 underline underline-offset-4 hover:text-ink"
                  >
                    Remove from this device
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
