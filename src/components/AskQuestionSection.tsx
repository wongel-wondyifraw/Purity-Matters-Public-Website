"use client";

import React, { useState } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { AnonymousQuestion } from "@/types";
import { submitAnonymousQuestion } from "@/services/api";

interface AskQuestionSectionProps {
  onQuestionSubmitted: (created: AnonymousQuestion) => void;
}

const MIN_LENGTH = 10;

export function AskQuestionSection({ onQuestionSubmitted }: AskQuestionSectionProps) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<AnonymousQuestion | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    if (text.trim().length < MIN_LENGTH) {
      setError(`Please write at least ${MIN_LENGTH} characters so we can understand your question.`);
      document.getElementById("question-input")?.focus();
      return;
    }

    setIsSending(true);
    setError(null);
    try {
      const created = await submitAnonymousQuestion(text.trim(), "General Inquiry");
      setSent(created);
      setText("");
      onQuestionSubmitted(created);
    } catch (err: unknown) {
      const reason = err instanceof TypeError ? "We could not reach the server." : err instanceof Error ? err.message : "";
      setError(`Your question was not sent. ${reason} What you wrote is still here, so you can try again.`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="ask-question-section" className="on-night bg-night text-white">
      <div className="site-wrap grid gap-10 py-20 sm:py-28 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div id="ask-intro" className="site-reveal">
          <h2 className="text-3xl font-bold leading-tight tracking-[-0.025em] sm:text-5xl">You can say it here.</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-white/80">
            Write it the way you would say it to someone you trust. It does not need to be tidy.
          </p>
          <p className="mt-6 max-w-md leading-relaxed text-white/80">
            Your question and its answer can be read by anyone on this website. Please leave out names, places and anything that
            could point to you or someone else.
          </p>
        </div>

        <div id="ask-card" className="site-reveal rounded-[28px] bg-white p-5 text-ink sm:p-8">
          {sent ? (
            <div id="ask-sent" role="status" className="site-fade flex min-h-80 flex-col items-start justify-center">
              <span className="grid size-14 place-items-center rounded-full bg-gold">
                <svg className="site-check size-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12.5 10 17.5 19.5 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3 className="mt-5 text-2xl font-bold tracking-tight">Your question is with the care team</h3>
              <p className="mt-2 max-w-md leading-relaxed text-ink-2">
                Come back to this page on this device to see the answer. If other people use this device, you can remove the
                question from it under Your questions.
              </p>
              <p className="mt-3 text-sm text-ink-3">Reference {sent.referenceNumber}</p>
              <button
                type="button"
                onClick={() => setSent(null)}
                className="site-press mt-6 inline-flex min-h-12 items-center rounded-full border border-ink/25 px-6 font-semibold hover:border-ink"
              >
                Ask another question
              </button>
            </div>
          ) : (
            <form id="ask-form" onSubmit={handleSubmit} noValidate>
              <label htmlFor="question-input" className="text-lg font-bold">
                Your question
              </label>
              <textarea
                id="question-input"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "ask-error" : undefined}
                rows={8}
                className="mt-3 block w-full resize-y rounded-2xl border border-ink/40 bg-white p-4 text-lg leading-relaxed outline-none transition-shadow focus:border-ink focus:ring-2 focus:ring-ink sm:p-5"
              />
              {error && (
                <p id="ask-error" role="alert" className="site-fade mt-3 flex items-start gap-2 font-medium text-bad">
                  <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}
              <button
                type="submit"
                id="btn-submit-question"
                aria-disabled={isSending}
                className="site-press mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-8 text-lg font-bold hover:bg-[#FFDD62] aria-disabled:opacity-70 sm:w-auto"
              >
                {isSending && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                <span>{isSending ? "Sending" : "Send without my name"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
