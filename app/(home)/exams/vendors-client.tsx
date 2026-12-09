"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function VendorsClient({
  vendors,
}: {
  vendors: { slug: string; name: string }[];
}) {

  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        {
          y: 25,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        ".vendor-card",
        {
          y: 30,
          opacity: 0,
          scale: 0.97,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardsRef.current,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <main className="bg-white">
      <section
        ref={sectionRef}
        className="relative w-full overflow-hidden bg-slate-50 py-14 sm:py-16 lg:py-20"
      >
        {/* Background Decorations */}
        <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[#65be08]/5 blur-3xl" />

        <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-[#229d13]/5 blur-3xl" />

        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* Breadcrumb */}
          <nav className="mb-6 flex" aria-label="Breadcrumb">
            <ol className="flex w-full flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/60 bg-white/60 px-4 py-2.5 shadow-sm backdrop-blur-md md:inline-flex md:w-auto md:flex-nowrap md:gap-0 md:space-x-2 md:rounded-full md:py-2">
              <li className="inline-flex items-center">
                <Link
                  href="/"
                  className="inline-flex items-center text-sm font-medium text-slate-500 transition-colors hover:text-[#229d13]"
                >
                  <svg
                    className="mr-2 h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z" />
                  </svg>

                  Home
                </Link>
              </li>

              <li aria-current="page">
                <div className="flex items-center">
                  <svg
                    className="mx-1 h-3 w-3 text-slate-400"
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

                  <span className="ml-1 text-sm font-bold text-slate-900 md:ml-2">
                    Exams
                  </span>
                </div>
              </li>
            </ol>
          </nav>

          {/* Heading */}
          <div ref={headingRef} className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#229d13]">
              Certification Exams
            </span>

            <h1 className="mt-4 text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[48px] lg:leading-[58px]">
              Popular{" "}
              <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                ExamsPilot
              </span>{" "}
              Exam Library
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
              Explore top certification vendors and start preparing with
              carefully reviewed Q&amp;A PDFs and practice exam material.
            </p>
          </div>

          {/* Vendor Cards */}
          <div
            ref={cardsRef}
            className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-12 xl:grid-cols-4 xl:gap-5"
          >
            {vendors.map((vendor, index) => (
              <Link
                key={`${vendor.slug}-${index}`}
                href={`/exams/${vendor.slug}`}
                prefetch
                className="vendor-card group block h-full"
                aria-label={`View all ${vendor.name} exams`}
              >
                <article className="relative flex h-full min-h-[190px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10 sm:min-h-[210px] sm:p-5">
                  {/* Top Accent */}
                  <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

                  {/* Decorative Circle */}
                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#65be08]/10 transition-all duration-300 group-hover:scale-125 group-hover:bg-[#65be08]/15" />

                  {/* Icon and Badge */}
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#229d13] to-[#65be08] text-white shadow-md shadow-[#65be08]/20 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
                      <svg
                        className="h-5 w-5 sm:h-6 sm:w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5A4.5 4.5 0 0 0 3 9.5v9A4.5 4.5 0 0 1 7.5 14c1.746 0 3.332.477 4.5 1.253m0-9C13.168 5.477 14.754 5 16.5 5A4.5 4.5 0 0 1 21 9.5v9a4.5 4.5 0 0 0-4.5-4.5c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                    </div>

                    <span className="hidden rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#229d13] sm:inline-flex">
                      Exam Library
                    </span>
                  </div>

                  {/* Vendor Content */}
                  <div className="relative z-10 mt-4 sm:mt-5">
                    <h2 className="line-clamp-2 break-words text-sm font-extrabold leading-5 tracking-[-0.02em] text-slate-950 transition-colors duration-300 group-hover:text-[#229d13] sm:text-xl sm:leading-7">
                      {vendor.name}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-[11px] font-medium leading-[18px] text-slate-500 transition-colors group-hover:text-slate-700 sm:text-sm sm:leading-6">
                      Practice questions and reliable certification preparation
                      material.
                    </p>
                  </div>

                  {/* Bottom CTA */}
                  <div className="relative z-10 mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:pt-4">
                    <span className="line-clamp-1 text-[11px] font-bold text-slate-700 transition-colors group-hover:text-[#229d13] sm:text-sm">
                      View all exams
                    </span>

                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-[#229d13] group-hover:text-white sm:h-8 sm:w-8">
                      <svg
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12h14m-6-6 6 6-6 6"
                        />
                      </svg>
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}