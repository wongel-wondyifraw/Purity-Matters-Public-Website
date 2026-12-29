"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { AnonymousQuestion } from "@/types";
import { AnswerBody } from "@/components/AnswerBody";

interface QuestionReaderModalProps {
  question: AnonymousQuestion | null;
  onClose: () => void;
}

export function QuestionReaderModal({ question, onClose }: QuestionReaderModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // The browser's own dialog keeps focus inside, closes on Escape and returns focus afterwards.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!question || !dialog) return;
    if (!dialog.open) dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [question]);

  if (!question) return null;

  return (
    <dialog
      ref={dialogRef}
      id="question-reader-modal"
      aria-labelledby="question-reader-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="site-dialog shadow-lift"
    >
      <div id="question-reader-body" className="max-h-[inherit] overflow-y-auto overscroll-contain p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <p className="pt-2.5 text-[15px] font-medium text-ink-3">{question.category}</p>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="site-press -mr-2 grid size-11 shrink-0 place-items-center rounded-full bg-canvas hover:bg-line"
          >
            <X className="size-5" />
          </button>
        </div>
        <h2 id="question-reader-title" className="mb-6 mt-3 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
          {question.question}
        </h2>
        <AnswerBody question={question} />
        <Link
          href="/questions"
          className="site-press mt-8 inline-flex min-h-12 items-center rounded-full border border-ink/25 px-6 font-semibold hover:border-ink"
        >
          See all answers
        </Link>
      </div>
    </dialog>
  );
}
