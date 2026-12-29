import React from "react";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="site-wrap py-20 sm:py-28">
      <h2 className="site-reveal max-w-2xl text-3xl font-bold leading-tight tracking-[-0.025em] sm:text-5xl">
        Ask quietly. A person answers.
      </h2>

      <ol id="how-it-works-steps" className="mt-10 grid gap-10 border-t border-ink/15 pt-10 md:grid-cols-3 md:gap-12">
        <li id="step-write" className="site-reveal">
          <span className="grid size-10 place-items-center rounded-full bg-gold text-lg font-bold" aria-hidden="true">
            1
          </span>
          <h3 className="mt-5 text-xl font-bold tracking-tight">Write your question</h3>
          <p className="mt-2 leading-relaxed text-ink-2">
            There is no account to make, and the form does not ask for a name, phone number or email.
          </p>
        </li>
        <li id="step-answer" className="site-reveal">
          <span className="grid size-10 place-items-center rounded-full bg-gold text-lg font-bold" aria-hidden="true">
            2
          </span>
          <h3 className="mt-5 text-xl font-bold tracking-tight">The care team answers</h3>
          <p className="mt-2 leading-relaxed text-ink-2">
            Someone from the pastoral care team reads it and writes back with guidance from Scripture.
          </p>
        </li>
        <li id="step-read" className="site-reveal">
          <span className="grid size-10 place-items-center rounded-full bg-gold text-lg font-bold" aria-hidden="true">
            3
          </span>
          <h3 className="mt-5 text-xl font-bold tracking-tight">Read it here</h3>
          <p className="mt-2 leading-relaxed text-ink-2">
            Come back on the same device to find your answer. It also joins the public answers, so it can help someone else.
          </p>
        </li>
      </ol>
    </section>
  );
}
