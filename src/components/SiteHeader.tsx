"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const onQuestions = usePathname()?.startsWith("/questions") ?? false;

  return (
    <header id="site-header" className="site-header sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
      <div className="site-wrap flex h-16 items-center justify-between gap-3 sm:h-18">
        <Link href="/" id="site-brand" className="flex min-h-11 items-center gap-2.5 rounded-xl">
          <Image src="/brand/purity-matters.png" alt="" width={36} height={36} className="size-9 rounded-[10px]" priority />
          <span className="text-base font-bold tracking-tight sm:text-lg">Purity Matters</span>
        </Link>

        <nav id="site-nav" aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/#how-it-works"
            className="hidden min-h-11 items-center rounded-full px-4 text-[15px] font-semibold hover:bg-ink/8 md:inline-flex"
          >
            How it works
          </Link>
          <Link
            href="/questions"
            aria-current={onQuestions ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold hover:bg-ink/8 aria-[current=page]:underline aria-[current=page]:decoration-gold aria-[current=page]:decoration-3 aria-[current=page]:underline-offset-8 sm:px-4"
          >
            Answers
          </Link>
          <Link
            href="/#ask-question-section"
            id="nav-ask-question-btn"
            className="site-press inline-flex min-h-11 items-center rounded-full bg-gold px-5 text-[15px] font-semibold hover:bg-[#FFDD62]"
          >
            <span className="sm:hidden">Ask</span>
            <span className="hidden sm:inline">Ask a question</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
