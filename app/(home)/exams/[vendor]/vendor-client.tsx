"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Exam } from "@/lib/catalog";

export default function VendorExamClient({
  vendor,
  vendorObj,
  exams,
}: {
  vendor: string;
  vendorObj: { slug: string; name: string } | null;
  exams: Exam[];
}) {

  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.set(headingRef.current, {
        y: 0,
        opacity: 1,
      });

      gsap.set(".exam-card", {
        y: 0,
        opacity: 1,
        scale: 1,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  if (!vendorObj) {
    return (
      <main className="min-h-[60vh] bg-white">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Vendor not found.
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              The vendor you are looking for does not exist.
            </p>

            <Link
              prefetch
              href="/exams"
              className="mt-6 inline-flex rounded-full bg-[#65be08] px-6 py-3 text-sm font-bold text-white transition-all duration-300 hover:bg-[#229d13]"
            >
              Back to Exams
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const followerName =
    exams.length > 0 ? exams[0].follower : vendorObj.name;

  return (
    <main className="bg-white">
      <section
        ref={sectionRef}
        className="relative w-full overflow-hidden bg-slate-50 py-14 sm:py-16 lg:py-20"
      >
        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* Breadcrumb + Vendor Badge */}
          <div className="mb-6 grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:gap-3 md:grid-cols-3">
            {/* Breadcrumb — Left */}
            <nav
              className="min-w-0 overflow-hidden"
              aria-label="Breadcrumb"
            >
              <ol className="flex min-w-0 items-center overflow-hidden rounded-full border border-slate-200/60 bg-white/50 px-2.5 py-2 shadow-sm backdrop-blur-md sm:w-fit sm:px-4">
                {/* Home */}
                <li className="flex shrink-0 items-center">
                  <Link
                    href="/"
                    className="inline-flex items-center text-[10px] font-medium text-slate-500 transition-colors hover:text-[#229d13] sm:text-sm"
                  >
                    <svg
                      className="mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z" />
                    </svg>

                    Home
                  </Link>
                </li>

                {/* All Vendors */}
                <li className="flex shrink-0 items-center">
                  <svg
                    className="mx-1 h-2.5 w-2.5 text-slate-400 sm:mx-2 sm:h-3 sm:w-3"
                    fill="none"
                    viewBox="0 0 6 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m1 9 4-4-4-4" />
                  </svg>

                  <Link
                    href="/exams"
                    className="whitespace-nowrap text-[10px] font-medium text-slate-500 transition-colors hover:text-[#229d13] sm:text-sm"
                  >
                    All Vendors
                  </Link>
                </li>

                {/* Current Vendor — hidden on mobile */}
                <li
                  aria-current="page"
                  className="hidden min-w-0 items-center sm:flex"
                >
                  <svg
                    className="mx-2 h-3 w-3 shrink-0 text-slate-400"
                    fill="none"
                    viewBox="0 0 6 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m1 9 4-4-4-4" />
                  </svg>

                  <span className="max-w-36 truncate text-sm font-bold text-slate-900 lg:max-w-64">
                    {followerName}
                  </span>
                </li>
              </ol>
            </nav>

            {/* Vendor Badge */}
            <div className="justify-self-end md:col-start-2 md:justify-self-center">
              <div className="inline-flex max-w-32 items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-2.5 py-2 sm:max-w-56 sm:px-4">
                <span className="mr-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#65be08] sm:mr-2 sm:h-2 sm:w-2" />

                <span className="truncate whitespace-nowrap text-[9px] font-bold uppercase tracking-[1px] text-[#229d13] sm:text-xs sm:tracking-[2px]">
                  {followerName} Exams
                </span>
              </div>
            </div>

            {/* Balancing column for desktop */}
            <div className="hidden md:block" />
          </div>

          {/* Main Heading */}
          <div
            ref={headingRef}
            className="mx-auto max-w-3xl text-center"
          >
            <h1 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[48px] lg:leading-[58px]">
              <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                {followerName}
              </span>{" "}
              Exam Library
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
              Hand-picked {followerName} certifications with real Q&amp;A PDFs,
              practice material, and instant access after purchase.
            </p>
          </div>

          {/* Empty State */}
          {exams.length === 0 && (
            <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-xl font-extrabold text-slate-900">
                No exams found.
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                This vendor does not have exams available yet.
              </p>
            </div>
          )}

          {/* Exam Cards */}
          {exams.length > 0 && (
            <section
              ref={cardsRef}
              className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-12 xl:grid-cols-4 xl:gap-5"
            >
              {exams.map((ex, index) => (
                <Link
                  key={`${ex.slug}-${index}`}
                  href={`/exams/${vendor}/${ex.slug}`}
                  className="exam-card group block"
                >
                  <article className="relative flex h-full min-h-[215px] flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10">
                    {/* Top Accent */}
                    <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

                    {/* Decorative Circle */}
                    <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#65be08]/10 transition-all duration-300 group-hover:scale-125 group-hover:bg-[#65be08]/15" />

                    {/* Top Row */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="inline-flex min-w-0 items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#65be08]" />

                        <span className="truncate">
                          {ex.follower || followerName}
                        </span>
                      </div>

                      <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-slate-400 transition-colors duration-300 group-hover:text-[#229d13]">
                        View →
                      </span>
                    </div>

                    {/* Exam Information */}
                    <div className="relative z-10 mt-5 flex-1">
                      <h2 className="break-words text-[26px] font-extrabold tracking-[-0.03em] text-slate-950 transition-colors duration-300 group-hover:text-[#229d13]">
                        {ex.examcode}
                      </h2>

                      <p className="mt-2 line-clamp-3 text-sm font-medium leading-6 text-slate-500">
                        {ex.examname ||
                          "Real Q&A PDF with instant download after purchase."}
                      </p>
                    </div>

                    {/* Bottom Row */}
                    <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#65be08]/30 bg-[#65be08]/10 text-[10px] font-extrabold text-[#229d13]">
                          PDF
                        </span>

                        Q&amp;A Included
                      </span>

                      <span className="inline-flex w-fit rounded-full bg-[#65be08]/10 px-3 py-1 text-[11px] font-bold text-[#229d13] transition-all duration-300 group-hover:bg-[#65be08] group-hover:text-white">
                        Start prep
                      </span>
                    </div>
                  </article>
                </Link>
              ))}
            </section>
          )}
        </div>
      </section>
    </main>
  );
}