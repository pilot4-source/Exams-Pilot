"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type TrendingExam = {
  code: string;
  vendorSlug: string;
  vendorName: string;
};

const exams: TrendingExam[] = [
  // Amazon / AWS
  { code: "AIF-C01", vendorSlug: "amazon", vendorName: "Amazon" },
  { code: "CLF-C02", vendorSlug: "amazon", vendorName: "Amazon" },
  { code: "SAA-C03", vendorSlug: "amazon", vendorName: "Amazon" },
  { code: "DVA-C02", vendorSlug: "amazon", vendorName: "Amazon" },

  // Cisco
  { code: "CAMS", vendorSlug: "cisco", vendorName: "Cisco" },

  // CompTIA
  { code: "N10-009", vendorSlug: "comptia", vendorName: "CompTIA" },
  { code: "SYO-701", vendorSlug: "comptia", vendorName: "CompTIA" },
  { code: "CAS-005", vendorSlug: "comptia", vendorName: "CompTIA" },

  // Microsoft
  { code: "AI-102", vendorSlug: "microsoft", vendorName: "Microsoft" },
  { code: "AI-900", vendorSlug: "microsoft", vendorName: "Microsoft" },
  { code: "AZ-104", vendorSlug: "microsoft", vendorName: "Microsoft" },
  { code: "AZ-900", vendorSlug: "microsoft", vendorName: "Microsoft" },
  { code: "DP-100", vendorSlug: "microsoft", vendorName: "Microsoft" },
  { code: "PL-300", vendorSlug: "microsoft", vendorName: "Microsoft" },
  { code: "SC-100", vendorSlug: "microsoft", vendorName: "Microsoft" },
];

export default function TrendingExams() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        {
          y: 35,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        ".exam-card",
        {
          y: 35,
          opacity: 0,
          scale: 0.96,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 85%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-slate-50 py-14 sm:py-16 lg:py-20"
    >
      {/* Background Glow */}
      
      

      {/* Same alignment as navbar */}
      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        {/* Heading */}
        <div ref={headingRef} className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
            <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
              Trending Certifications
            </span>
          </div>

          <h2 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[48px] lg:leading-[58px]">
            Popular{" "}
            <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
              ExamsPilot
            </span>{" "}
            Exam Library
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
            Hand-picked top certifications across Amazon, Microsoft, Cisco,
            CompTIA and more.
          </p>
        </div>

        {/* Cards */}
        <div
          ref={cardsRef}
          className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-12 xl:grid-cols-4 xl:gap-5"
        >
          {exams.map((exam, index) => (
            <Link
              key={`${exam.vendorSlug}-${exam.code}-${index}`}
              href={`/exams/${exam.vendorSlug}/${exam.code.toLowerCase()}`}
              className="exam-card group block"
            >
              <article className="relative flex h-full min-h-[190px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10">
                {/* Top Accent */}
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

                {/* Decorative Circle */}
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#65be08]/10 transition-all duration-300 group-hover:scale-125 group-hover:bg-[#65be08]/15" />

                {/* Vendor */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="inline-flex min-w-0 items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#65be08]" />
                    <span className="truncate">{exam.vendorName}</span>
                  </div>

                  <span className="text-[11px] font-bold text-slate-400 transition-colors duration-300 group-hover:text-[#229d13]">
                    View →
                  </span>
                </div>

                {/* Exam Code */}
                <div className="relative z-10 mt-5 flex-1">
                  <h3 className="text-[26px] font-extrabold tracking-[-0.03em] text-slate-950 transition-colors duration-300 group-hover:text-[#229d13]">
                    {exam.code}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm font-medium leading-5 text-slate-500">
                    Real Q&amp;A PDF with instant access after purchase.
                  </p>
                </div>

                {/* Bottom */}
                <div className="relative z-10 mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#229d13] transition-transform duration-300 group-hover:scale-110"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <rect
                        x="4"
                        y="4"
                        width="16"
                        height="16"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                      <path
                        d="M8 9h8M8 13h5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                    </svg>
                    PDF Q&amp;A
                  </span>

                  <span className="inline-flex w-fit rounded-full bg-[#65be08]/10 px-3 py-1 text-[11px] font-bold text-[#229d13] transition-all duration-300 group-hover:bg-[#65be08] group-hover:text-white">
                    Start prep
                  </span>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>

      {/* Back to top bubble */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        className="fixed bottom-5 right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:bg-[#65be08] hover:text-white sm:bottom-6 sm:right-6 sm:h-12 sm:w-12"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M6 14l6-6 6 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </section>
  );
}