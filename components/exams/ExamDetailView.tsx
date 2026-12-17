"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { Exam } from "@/lib/catalog";
import AddToCartButton from "../AddToCartButton";
import ExamTabs from "./exams/ExamTabs";

export default function ExamDetailView({ exam }: { exam: Exam }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const factsRef = useRef<HTMLDivElement | null>(null);
  const priceRef = useRef<HTMLDivElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);

  const defaultFormat =
    exam.formats.find((f) => f === "PDF + Test Engine") || exam.formats[0];

  const [selectedFormat, setSelectedFormat] = useState(defaultFormat);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Instantly display the image without fade-in animation for immediate visibility
      gsap.set(imageRef.current, { x: 0, opacity: 1, scale: 1 });

      gsap.fromTo(
        contentRef.current,
        {
          x: 25,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          delay: 0.08,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        ".exam-fact-card",
        {
          y: 22,
          opacity: 0,
          scale: 0.98,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.05,
          delay: 0.18,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        priceRef.current,
        {
          y: 24,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          delay: 0.28,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        tabsRef.current,
        {
          y: 30,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          delay: 0.36,
          ease: "power3.out",
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <main className="bg-white">
      <section
        ref={sectionRef}
        className="relative w-full overflow-hidden bg-slate-50 py-8 sm:py-10 lg:py-14"
      >
        {/* Background Glow */}



        {/* Same alignment as navbar */}
        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* Breadcrumb */}
          <nav className="mb-6 flex" aria-label="Breadcrumb">
            <ol className="flex flex-wrap md:inline-flex md:flex-nowrap items-center gap-1.5 md:gap-0 md:space-x-2 rounded-2xl md:rounded-full border border-slate-200/60 bg-white/50 px-4 py-2.5 md:py-2 backdrop-blur-md shadow-sm w-full md:w-auto">
              <li className="inline-flex items-center">
                <Link href="/" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-[#229d13] transition-colors">
                  <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z" />
                  </svg>
                  Home
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="mx-1 h-3 w-3 text-slate-400" fill="none" viewBox="0 0 6 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m1 9 4-4-4-4" />
                  </svg>
                  <Link href="/exams" className="ml-1 text-sm font-medium text-slate-500 hover:text-[#229d13] transition-colors md:ml-2">
                    Exams
                  </Link>
                </div>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="mx-1 h-3 w-3 text-slate-400" fill="none" viewBox="0 0 6 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m1 9 4-4-4-4" />
                  </svg>
                  <Link href={`/exams/${exam.vendor?.toLowerCase()}`} className="ml-1 text-sm font-medium text-slate-500 hover:text-[#229d13] transition-colors md:ml-2">
                    {exam.follower?.replace("EXAMSPILOT", "").trim()}
                  </Link>
                </div>
              </li>
              <li aria-current="page">
                <div className="flex items-center">
                  <svg className="mx-1 h-3 w-3 text-slate-400" fill="none" viewBox="0 0 6 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m1 9 4-4-4-4" />
                  </svg>
                  <span className="ml-1 text-sm font-bold text-slate-900 md:ml-2">
                    {exam.examcode} Exam PDF {new Date().getFullYear()} - {exam.examcertification}
                  </span>
                </div>
              </li>
            </ol>
          </nav>

          {/* Top Section */}
          <div className="grid items-start gap-6 lg:grid-cols-[38fr_62fr] lg:gap-8 xl:gap-10">
            {/* Left Image Card */}
            <div ref={imageRef} className="w-full">
              <div className="relative overflow-hidden rounded-[28px] border  bg-white shadow-sm">
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#65be08]/10 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#65be08]/40 blur-2xl" />

                <div className="group relative flex min-h-[270px] items-center justify-center px-5  pt-7 sm:min-h-[340px] sm:px-7 lg:min-h-[405px] xl:min-h-[430px]">
                  <Image
                    src="/book.png"
                    alt={`${exam.examcode} product`}
                    width={420}
                    height={420}
                    priority
                    className="h-auto w-full max-w-[240px] object-contain drop-shadow-2xl transition-transform duration-500 ease-out group-hover:scale-105 sm:max-w-[300px] lg:max-w-[335px] xl:max-w-[350px]"
                  />
                </div>


              </div>

            
            </div>

            {/* Right Content */}
            <div ref={contentRef} className="w-full space-y-4">
              {/* Heading */}
              <header className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[2px] text-[#229d13]">
                  <span className="h-2 w-2 rounded-full bg-[#65be08]" />
                  Certification Exam
                </div>

                <h1 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950  sm:leading-[50px]  lg:leading-[54px]  xl:leading-[58px]">
                  {exam.examtitle} {new Date().getFullYear()}
                </h1>

               <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[11px] sm:text-sm">
  {/* Vendor */}
  <span className="min-w-0 text-slate-600">
    <strong className="font-bold text-slate-950">Vendor:</strong>{" "}
    <span className="font-medium">
      {exam.follower.replace("EXAMSPILOT", "").trim()}
    </span>
  </span>

  {/* Divider */}
  <span className="hidden h-4 w-px bg-slate-400 sm:block" />

  {/* Updated */}
  <span
    suppressHydrationWarning
    className="whitespace-nowrap text-slate-600"
  >
    <strong className="font-bold text-slate-950">Updated:</strong>{" "}

    <span className="sm:hidden">
      {new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}
    </span>

    <span className="hidden sm:inline">
      {new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })}
    </span>
  </span>

  {/* Divider */}
  <span className="hidden h-4 w-px bg-slate-400 sm:block" />

  {/* Questions */}
  <span className="whitespace-nowrap font-bold text-slate-950">
    {exam.totalQuestions}+ Q&amp;As
  </span>

  {/* Divider */}
  <span className="hidden h-4 w-px bg-slate-400 sm:block" />

  {/* Reviews */}
  <span className="flex items-center gap-2 whitespace-nowrap">
    <img
      src="/stars.png"
      alt="Rating"
      className="h-4 w-auto object-contain sm:h-[18px]"
    />

    <span className="font-bold text-slate-900">
      {exam.review} verified reviews
    </span>
  </span>
</div>
              </header>

              {/* Quick Facts */}
              <section ref={factsRef} className="grid gap-4 sm:grid-cols-2">
                <div className="exam-fact-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1  hover:shadow-lg hover:shadow-[#65be08]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#229d13]">
                    Exam Name
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm font-semibold leading-6 text-slate-900">
                    {exam.examname.replace("EXAMSPILOT", "")}
                  </p>
                </div>

                <div className="exam-fact-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1  hover:shadow-lg hover:shadow-[#65be08]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#229d13]">
                    Certification
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm font-semibold leading-6 text-slate-900">
                    {exam.examcertification}
                  </p>
                </div>

                <div className="exam-fact-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1  hover:shadow-lg hover:shadow-[#65be08]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#229d13]">
                    Exam Code
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-900">
                    {exam.examcode}
                  </p>
                </div>

                <div className="exam-fact-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1  hover:shadow-lg hover:shadow-[#65be08]/10">
                  <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#229d13]">
                    Questions
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-900">
                    {exam.totalQuestions}+ with detailed explanations
                  </p>
                </div>
              </section>

              {/* Price + Format + Cart */}
              <section
                ref={priceRef}
                className="relative overflow-hidden rounded-[28px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1  hover:shadow-lg hover:shadow-[#65be08]/10 sm:p-6 lg:p-7"
              >
                <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#65be08]/10 blur-2xl" />

                <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
                  {/* Price */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                      One-time payment
                    </p>

                    <div className="flex flex-wrap items-end gap-2">
                      <span className="text-[38px] font-extrabold leading-none text-[#229d13] sm:text-[44px]">
                        ${exam.price}
                      </span>

                      <span className="pb-1 text-sm font-bold text-[#229d13]">
                        USD • Lifetime access
                      </span>
                    </div>
                  </div>

                  {/* Format + Button */}
                  <div className="flex w-full flex-col gap-4 xl:w-auto xl:items-end">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                      {/* Guarantee Link */}
                      <Link
                        href="/guarantee"
                        className="flex items-center gap-1.5 text-[14px] font-bold text-[#229d13] transition-colors hover:text-[#1a7a0e] hover:underline sm:text-[15px]"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2.5}
                          stroke="currentColor"
                          className="h-4 w-4 sm:h-5 sm:w-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"
                          />
                        </svg>
                        100% Money Back Guarantee
                      </Link>

                      <div className="flex flex-wrap items-center gap-2">
                      {exam.formats.map((format) => {
                        const active = selectedFormat === format;

                        return (
                          <button
                            key={format}
                            type="button"
                            onClick={() => setSelectedFormat(format)}
                            className={[
                              "rounded-full border cursor-pointer px-4 py-2 text-xs font-bold transition-all duration-300",
                              active
                                ? "scale-105 border-[#65be08] bg-white text-[#229d13] shadow-sm"
                                : "border-[#65be08] bg-white/60 text-slate-500 hover:bg-white hover:text-[#229d13]",
                            ].join(" ")}
                          >
                            {format}
                          </button>
                        );
                      })}
                    </div>
                    </div>

                    <div className="w-full sm:w-auto">
                      <AddToCartButton
                        vendorSlug={exam.vendor}
                        slug={exam.slug}
                        title={`${exam.examtitle} – ${selectedFormat}`}
                        code={exam.examcode}
                        price={exam.price}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Features Section */}
          <div className="mt-10 sm:mt-12 lg:mt-14">
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-4 md:gap-6 lg:gap-8 px-2 sm:px-4">
              {/* Feature 1 */}
              <div className="flex flex-col items-center justify-center text-center gap-4 group">
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <img src="/icon-update.png" alt="Free Updates" className="h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-sm" />
                </div>
                <span className="text-[13px] font-bold text-slate-800 sm:text-sm lg:text-[15px]">3 months Free Updates</span>
              </div>

              {/* Feature 2 */}
              <div className="flex flex-col items-center justify-center text-center gap-4 group">
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <img src="/icon-support.png" alt="Customer Support" className="h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-sm" />
                </div>
                <span className="text-[13px] font-bold text-slate-800 sm:text-sm lg:text-[15px]">24/7 Customer Support</span>
              </div>

              {/* Feature 3 */}
              <div className="flex flex-col items-center justify-center text-center gap-4 group">
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <img src="/icon-security.png" alt="Security and Privacy" className="h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-sm" />
                </div>
                <span className="text-[13px] font-bold text-slate-800 sm:text-sm lg:text-[15px]">Security and Privacy</span>
              </div>

              {/* Feature 4 */}
              <div className="flex flex-col items-center justify-center text-center gap-4 group">
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <img src="/icon-money.png" alt="Money Back Guarantee" className="h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-sm" />
                </div>
                <span className="text-[13px] font-bold text-slate-800 sm:text-sm lg:text-[15px]">Money Back Guarantee</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div ref={tabsRef} className="mt-10 sm:mt-12 lg:mt-14">
            <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
              <ExamTabs exam={exam} examCode={exam.examcode} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}