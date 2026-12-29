"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { AnonymousQuestion } from "@/types";
import { searchSemanticQuestions } from "@/lib/semanticSearch";

interface QuestionSearchProps {
  questions: AnonymousQuestion[];
  onSelectQuestion: (question: AnonymousQuestion) => void;
}

const LIST_ID = "question-suggestions";

export function QuestionSearch({ questions, onSelectQuestion }: QuestionSearchProps) {
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const matches = useMemo(() => searchSemanticQuestions(query, questions, 5), [query, questions]);
  const showList = isOpen && matches.length > 0;

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  const pick = (question: AnonymousQuestion) => {
    setIsOpen(false);
    onSelectQuestion(question);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (showList && matches[activeIndex]) {
      pick(matches[activeIndex].question);
      return;
    }
    const trimmed = query.trim();
    router.push(trimmed ? `/questions?q=${encodeURIComponent(trimmed)}` : "/questions");
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (!matches.length || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    event.preventDefault();
    setIsOpen(true);
    const step = event.key === "ArrowDown" ? 1 : -1;
    setActiveIndex((index) => (index + step + matches.length) % matches.length);
  };

  return (
    <div ref={boxRef} id="question-search" className="relative z-20 mx-auto w-full max-w-2xl text-left">
      <form
        id="question-search-form"
        role="search"
        onSubmit={submit}
        className="flex h-16 items-center gap-2 rounded-full bg-white pl-5 pr-2 shadow-card ring-1 ring-ink/20 transition-shadow duration-300 focus-within:shadow-lift focus-within:ring-2 focus-within:ring-ink sm:pl-6"
      >
        <Search className="size-5 shrink-0 text-ink-3" aria-hidden="true" />
        <input
          ref={inputRef}
          id="question-search-input"
          type="text"
          enterKeyHint="search"
          role="combobox"
          aria-label="Search answered questions"
          aria-expanded={showList}
          aria-controls={LIST_ID}
          aria-autocomplete="list"
          aria-activedescendant={showList && activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined}
          autoComplete="off"
          placeholder="Shame, lust, forgiveness"
          value={query}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(-1);
            setIsOpen(true);
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-base font-medium text-ink outline-none placeholder:text-ink-3 sm:text-lg"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="site-press grid size-11 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-canvas hover:text-ink"
          >
            <X className="size-5" />
          </button>
        )}
        <button
          type="submit"
          className="site-press inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-4 font-semibold text-white hover:bg-black sm:px-6"
        >
          <span className="hidden sm:inline">Search</span>
          <ArrowRight className="size-5 sm:hidden" aria-hidden="true" />
          <span className="sr-only sm:hidden">Search</span>
        </button>
      </form>

      <div
        id={LIST_ID}
        role="listbox"
        aria-label="Matching answers"
        hidden={!showList}
        className="site-fade absolute inset-x-0 top-[calc(100%+0.5rem)] overflow-hidden rounded-3xl bg-white p-2 shadow-lift"
      >
        {matches.map((match, index) => (
          <div
            key={match.question.id}
            id={`suggestion-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            onPointerEnter={() => setActiveIndex(index)}
            onClick={() => pick(match.question)}
            className="rounded-2xl px-4 py-3 aria-selected:bg-canvas"
          >
            <p className="line-clamp-2 font-semibold leading-snug">{match.question.question}</p>
            <p className="mt-0.5 line-clamp-1 text-sm text-ink-3">{match.matchedSnippet}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
