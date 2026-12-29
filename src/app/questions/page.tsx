"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ChevronDown, LinkIcon, Search, X } from "lucide-react";
import { AnonymousQuestion } from "@/types";
import { fetchPublicWisdomQuestions } from "@/services/api";
import { searchSemanticQuestions } from "@/lib/semanticSearch";
import { AnswerBody } from "@/components/AnswerBody";

const BATCH_SIZE = 30;

function QuestionsContent() {
  const searchParams = useSearchParams();
  const linkedId = Number(searchParams.get("id")) || null;

  const [questions, setQuestions] = useState<AnonymousQuestion[]>([]);
  const [usingFallback, setUsingFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState("All");
  const [openId, setOpenId] = useState<number | null>(linkedId);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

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

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    questions.forEach((item) => counts.set(item.category, (counts.get(item.category) || 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1]);
  }, [questions]);

  // Best match first while searching. Otherwise newest first, after the answer a shared link points to.
  const results = useMemo(() => {
    const inCategory = category === "All" ? questions : questions.filter((item) => item.category === category);
    if (query.trim()) {
      return searchSemanticQuestions(query, inCategory, inCategory.length).map((match) => match.question);
    }
    const linked = inCategory.find((item) => item.id === linkedId);
    return linked ? [linked, ...inCategory.filter((item) => item !== linked)] : inCategory;
  }, [questions, category, query, linkedId]);

  const shown = results.slice(0, visibleCount);

  useEffect(() => {
    if (!linkedId || isLoading) return;
    document.getElementById(`question-card-${linkedId}`)?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [linkedId, isLoading]);

  const resetView = () => {
    setVisibleCount(BATCH_SIZE);
    setOpenId(null);
  };

  const copyLink = async (id: number) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/questions?id=${id}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      window.prompt("Copy this link", `${window.location.origin}/questions?id=${id}`);
    }
  };

  return (
    <main id="main" className="flex-1 pb-20">
      <section id="questions-header-section" className="site-wrap pb-8 pt-8 sm:pt-14">
        <h1 className="site-rise max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
          You are not the only one asking
        </h1>
        <p className="site-rise mt-4 max-w-xl text-lg leading-relaxed text-ink-2" style={{ "--i": 1 } as React.CSSProperties}>
          Real questions sent without a name, answered by our pastoral care team.
        </p>
        {usingFallback && (
          <p id="questions-fallback-notice" role="status" className="mt-5 rounded-2xl bg-gold-soft px-5 py-4 text-[15px]">
            We could not load the newest answers. These are a few from our collection.
          </p>
        )}
      </section>

      <div id="questions-search-panel" className="site-wrap">
        <div
          id="questions-search-bar"
          className="flex h-14 items-center gap-3 rounded-full border border-ink/25 bg-white pl-5 pr-1.5 focus-within:border-ink focus-within:ring-1 focus-within:ring-ink"
        >
          <Search className="size-5 shrink-0 text-ink-3" aria-hidden="true" />
          <input
            type="text"
            enterKeyHint="search"
            id="search-all-questions-input"
            aria-label="Search answers"
            placeholder="Search answers"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              resetView();
            }}
            className="h-full min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-ink-3"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                resetView();
              }}
              className="grid size-11 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-canvas hover:text-ink"
            >
              <X className="size-5" />
            </button>
          )}
        </div>

        <div
          id="category-filter-chips"
          role="group"
          aria-label="Topics"
          className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {[["All", questions.length] as [string, number], ...categories].map(([name, count]) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => {
                setCategory(name);
                resetView();
              }}
              className="site-press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-ink/20 bg-white px-4 text-[15px] font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              <span>{name}</span>
              <span className="font-medium tabular-nums opacity-75">{count}</span>
            </button>
          ))}
        </div>
      </div>

      <section id="questions-list-section" aria-label="Answers" className="site-wrap mt-6">
        <p id="search-results-summary" role="status" className="mb-3 text-[15px] text-ink-3">
          {isLoading ? "Loading answers" : `${results.length} ${results.length === 1 ? "answer" : "answers"}`}
        </p>

        {!isLoading && results.length === 0 && (
          <div id="empty-questions-state" className="site-fade rounded-3xl bg-white px-6 py-14 text-center shadow-card">
            <h2 className="text-2xl font-bold tracking-tight">No answer matches that yet</h2>
            <p className="mx-auto mt-2 max-w-md leading-relaxed text-ink-2">
              Try fewer words or another topic, or send the question to our care team.
            </p>
            <Link
              href="/#ask-question-section"
              className="site-press mt-6 inline-flex min-h-12 items-center rounded-full bg-gold px-7 font-bold hover:bg-[#FFDD62]"
            >
              Ask a question
            </Link>
          </div>
        )}

        {results.length > 0 && (
          <ul id="questions-list" className="overflow-hidden rounded-3xl bg-white shadow-card">
            {shown.map((item) => {
              const isOpen = openId === item.id;
              return (
                <li key={item.id} id={`question-card-${item.id}`} className="border-line not-first:border-t">
                  <h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`answer-${item.id}`}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left -outline-offset-4 transition-colors hover:bg-canvas/60 sm:px-8 sm:py-6"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ink-3">{item.category}</span>
                        <span className="mt-1 block text-lg font-bold leading-snug tracking-tight sm:text-xl">{item.question}</span>
                      </span>
                      <ChevronDown
                        className={`mt-5 size-6 shrink-0 text-ink-3 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  </h2>
                  <div id={`answer-${item.id}`} className="site-expand" data-open={isOpen}>
                    <div>
                      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                        <AnswerBody question={item} />
                        <button
                          type="button"
                          onClick={() => copyLink(item.id)}
                          className="site-press mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/20 px-5 text-[15px] font-semibold hover:border-ink"
                        >
                          {copiedId === item.id ? <Check className="size-4 text-good" /> : <LinkIcon className="size-4" />}
                          <span aria-live="polite">{copiedId === item.id ? "Link copied" : "Copy link"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {shown.length < results.length && (
          <div id="questions-more" className="mt-6 flex flex-col items-center gap-3">
            <p className="text-[15px] text-ink-3 tabular-nums">
              {shown.length} of {results.length} shown
            </p>
            <button
              type="button"
              onClick={() => setVisibleCount(shown.length + BATCH_SIZE)}
              className="site-press inline-flex min-h-12 items-center rounded-full bg-ink px-7 font-semibold text-white hover:bg-black"
            >
              Show more answers
            </button>
          </div>
        )}
      </section>

      {results.length > 0 && (
        <section id="questions-footer-cta" className="site-wrap mt-14">
          <div className="site-reveal flex flex-col items-start justify-between gap-6 rounded-3xl bg-gold p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Is your question missing?</h2>
              <p className="mt-1.5 text-lg">Send it without your name, and the care team will read it.</p>
            </div>
            <Link
              href="/#ask-question-section"
              className="site-press inline-flex min-h-13 shrink-0 items-center rounded-full bg-ink px-7 text-lg font-semibold text-white hover:bg-black"
            >
              Ask a question
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}

export default function QuestionsPage() {
  return (
    <Suspense
      fallback={
        <main id="main" className="site-wrap min-h-dvh flex-1 pt-14">
          <p role="status" className="text-ink-3">Loading answers</p>
        </main>
      }
    >
      <QuestionsContent />
    </Suspense>
  );
}
