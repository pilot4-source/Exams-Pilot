"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { demoQuestions } from "@/lib/demoquestions";

export default function DemoQuestions({ examCode }: { examCode: string }) {
  const questions = demoQuestions[examCode] ?? [];
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".demo-question-card",
        {
          y: 24,
          opacity: 0,
          scale: 0.98,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, [examCode]);

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-6 text-center">
        <p className="text-sm font-semibold text-slate-500">
          No demo questions available.
        </p>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="space-y-5">
      {questions.map((q, index) => (
        <article
          key={`${q.id}-${index}`}
          className="demo-question-card overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-[#65be08]/60 hover:shadow-lg hover:shadow-[#65be08]/10"
        >
          {/* Header */}
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-gradient-to-r from-[#65be08] to-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#65be08] text-sm font-extrabold text-white shadow-sm">
                {q.id}
              </span>

              <div>
                <p className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  Demo Question
                </p>
                <h3 className="text-lg font-extrabold tracking-[-0.02em] text-slate-950 sm:text-xl">
                  Question #{q.id}
                </h3>
              </div>
            </div>

            <span className="inline-flex w-fit rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-3 py-1 text-xs font-bold text-[#229d13]">
              Practice
            </span>
          </div>

          {/* Question */}
          <div className="px-5 py-5 sm:px-6">
            <p className="whitespace-pre-line text-sm font-medium leading-7 text-slate-700 sm:text-base">
              {q.question.trim()}
            </p>

            {/* Answer */}
            <details className="group mt-5 rounded-2xl border border-slate-200 bg-slate-50 transition-all duration-300 open:border-[#65be08]/40 open:bg-[#65be08]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm font-bold text-[#229d13] transition-colors duration-300">
                <span>Show Answer</span>

                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#229d13] transition-transform duration-300 group-open:rotate-180">
                  ↓
                </span>
              </summary>

              <div className="border-t border-[#65be08]/20 px-4 py-4">
                <p className="whitespace-pre-line text-sm font-medium leading-7 text-slate-700 sm:text-base">
                  {q.answer}
                </p>
              </div>
            </details>
          </div>
        </article>
      ))}
    </div>
  );
}