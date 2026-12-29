import React from "react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer id="site-footer" className="on-night relative -mt-px bg-night text-white">
      <div className="site-wrap flex flex-col gap-8 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-12 sm:flex-row sm:items-end sm:justify-between">
        <div id="footer-about" className="max-w-md">
          <p className="text-lg font-bold">Purity Matters</p>
          <p className="mt-2 text-[15px] leading-relaxed text-white/75">
            Answers here are pastoral guidance, not medical or emergency care. If you or someone else is in danger, contact your
            local emergency service first.
          </p>
        </div>

        <nav id="footer-nav" aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">
          <Link href="/questions" className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">
            Answered questions
          </Link>
          <Link href="/#how-it-works" className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">
            How it works
          </Link>
          <Link
            href="/#ask-question-section"
            className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
          >
            Ask a question
          </Link>
        </nav>
      </div>
    </footer>
  );
}
