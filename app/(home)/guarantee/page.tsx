"use client";

import { useEffect, useRef } from "react";
import {
  BadgeCheck,
  FileText,
  GraduationCap,
  RefreshCcw,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const steps = [
  {
    step: "STEP 1",
    title: "Prepare for Your Exam",
    text: "Study with our exam-focused materials, practice questions, and PDF resources to strengthen your knowledge before booking your certification exam.",
    icon: GraduationCap,
  },
  {
    step: "STEP 2",
    title: "Attempt the Official Exam",
    text: "Take your certification exam after preparing with ExamsPilot materials and complete your first official attempt.",
    icon: BadgeCheck,
  },
  {
    step: "STEP 3",
    title: "Didn’t Pass? No Worries",
    text: "If you do not pass on your first attempt, contact us within 30 days of purchase and share the required information so we can review your case.",
    icon: ShieldCheck,
  },
  {
    step: "STEP 4",
    title: "Receive Refund or Replacement",
    text: "You can choose between a refund or replacement access based on our guarantee policy after your submitted details are verified.",
    icon: RefreshCcw,
  },
];

const claimItems = [
  "A scanned copy of your exam enrollment slip.",
  "A scanned copy of your official exam result or score report.",
  "Your purchase transaction ID.",
  "The name of your exam center.",
];

export default function GuaranteePage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const stepsRef = useRef<HTMLDivElement | null>(null);
  const claimRef = useRef<HTMLDivElement | null>(null);

  /* Meta title and meta description */
  useEffect(() => {
    const metaTitle =
      "ExamsPilot Guarantee | Verified Exam Material You Can Trust";

    const metaDescription =
      "ExamsPilot stands behind every product. If our material doesn't help you prepare effectively, we'll make it right. Learn about our quality guarantee.";

    document.title = metaTitle;

    let descriptionTag = document.querySelector(
      'meta[name="description"]'
    ) as HTMLMetaElement | null;

    if (!descriptionTag) {
      descriptionTag = document.createElement("meta");
      descriptionTag.name = "description";
      document.head.appendChild(descriptionTag);
    }

    descriptionTag.content = metaDescription;
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroRef.current,
        {
          y: 32,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        introRef.current,
        {
          y: 32,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          delay: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: introRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        ".guarantee-step-card",
        {
          y: 28,
          opacity: 0,
          scale: 0.97,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: stepsRef.current,
            start: "top 88%",
          },
        }
      );

      gsap.fromTo(
        claimRef.current,
        {
          y: 30,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: claimRef.current,
            start: "top 88%",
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
        {/* Background Glow */}

        {/* Same alignment as navbar */}
        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* Hero */}
          <header
            ref={heroRef}
            className="overflow-hidden rounded-[32px] border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-md sm:p-7 lg:p-9"
          >
            <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
              <div>
                <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                  <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

                  <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
                    100% Money-Back Guarantee
                  </span>
                </div>

                <h1 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[52px] lg:leading-[62px]">
                  <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                    ExamsPilot
                  </span>{" "}
                  Money-Back Guarantee
                </h1>

                <p className="mt-4 max-w-3xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
              We put a lot of work into every exam preparation package we offer. Hundreds of questions, detailed answer explanations, and continuous updates — all reviewed by certified professionals who understand the material inside and out. 
                </p>

                  <p className="mt-4 max-w-3xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
But we also know that trust isn't built on promises. It's built on accountability.                </p>

                  <p className="mt-4 max-w-3xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
That's why ExamsPilot backs every product with a straightforward quality guarantee. If the material you receive doesn't meet the standard we've described — outdated content, missing questions, inaccurate answers — we'll make it right. No runaround, no fine print.                </p>
              </div>

              <div className="rounded-[28px] border border-[#65be08]/20 bg-[#65be08]/10 p-5 sm:p-6">
                <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-[#229d13] shadow-sm">
                  <WalletCards className="h-7 w-7" />
                </div>

                <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-950">
                  Risk-Free Preparation
                </h2>

                <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                  Study with confidence knowing that ExamsPilot stands behind
                  its material with a clear and fair guarantee process.
                </p>
              </div>
            </div>
          </header>

          {/* Intro */}
          <div
            ref={introRef}
            className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_0.8fr] lg:items-start"
          >
            <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
              <div className="mb-4 inline-flex items-center justify-center rounded-full bg-[#65be08]/10 px-4 py-2">
                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  Policy Overview
                </span>
              </div>

              <div className="space-y-5 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                <p>
                  Exam preparation can be stressful, especially when your
                  certification is important for career growth. That is why
                  ExamsPilot provides accurate and updated exam materials and
                  supports them with a clear refund policy.
                </p>

                <p>
                  If you study with our resources and still do not pass your
                  certification exam on the first attempt, contact our support
                  team within the required timeframe. We will verify your
                  details and process your refund or replacement according to
                  the policy.
                </p>
              </div>
            </div>

            <aside className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13]">
                <ShieldCheck className="h-6 w-6" />
              </div>

              <h2 className="text-xl font-extrabold text-slate-950">
                What This Guarantee Means
              </h2>

              <p className="mt-2 text-sm font-medium text-slate-500">
                You are protected if:
              </p>

              <ul className="mt-4 space-y-3 text-sm font-medium leading-6 text-slate-600">
                <li className="flex gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#65be08]" />
                  You used ExamsPilot materials for your exam preparation.
                </li>

                <li className="flex gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#65be08]" />
                  You took the official certification exam.
                </li>

                <li className="flex gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#65be08]" />
                  You did not pass on your first attempt and can share proof.
                </li>
              </ul>

              <p className="mt-4 text-xs font-medium leading-5 text-slate-500">
                Read the full conditions below to understand how and when you
                can claim your refund or replacement.
              </p>
            </aside>
          </div>

          {/* How It Works */}
          <section className="mt-14">
            <div className="mb-8 max-w-3xl">
              <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  Process
                </span>
              </div>

              <h2 className="text-[28px] font-extrabold leading-[36px] tracking-[-0.03em] text-slate-950 sm:text-[36px] sm:leading-[46px]">
                How Our Guarantee Works
              </h2>

              <p className="mt-3 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                Follow these simple steps to understand how the ExamsPilot
                guarantee process works.
              </p>
            </div>

            <div
              ref={stepsRef}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 xl:gap-5"
            >
              {steps.map((item, index) => {
                const Icon = item.icon;

                return (
                  <article
                    key={`${item.step}-${index}`}
                    className="guarantee-step-card group relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10 sm:p-6"
                  >
                    <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

                    <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#65be08]/10 transition-all duration-300 group-hover:scale-125" />

                    <div className="relative z-10">
                      <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13] ring-1 ring-[#65be08]/20">
                        <Icon className="h-6 w-6" />
                      </div>

                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#229d13]">
                        {item.step}
                      </span>

                      <h3 className="mt-4 text-lg font-extrabold leading-6 text-slate-950">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-sm font-medium leading-6 text-slate-600">
                        {item.text}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Claim Section */}
          <section ref={claimRef} className="mt-14">
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
              <div>
                <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                  <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

                  <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                    Claim Process
                  </span>
                </div>

                <h2 className="text-[28px] font-extrabold leading-[36px] tracking-[-0.03em] text-slate-950 sm:text-[36px] sm:leading-[46px]">
                  How to Claim Your Guarantee
                </h2>

                <p className="mt-3 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                  Claiming your refund is simple. Provide the required documents
                  when contacting our support team.
                </p>
              </div>

              <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13]">
                    <FileText className="h-6 w-6" />
                  </div>

                  <div>
                    <h3 className="text-xl font-extrabold text-slate-950">
                      Required Documents
                    </h3>

                    <p className="text-sm font-medium text-slate-500">
                      Prepare these before submitting your request.
                    </p>
                  </div>
                </div>

                <ul className="space-y-3">
                  {claimItems.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="flex gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-medium leading-6 text-slate-600"
                    >
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#65be08] text-[11px] font-extrabold text-white">
                        {index + 1}
                      </span>

                      {item}
                    </li>
                  ))}
                </ul>

                <p className="mt-5 rounded-2xl bg-[#65be08]/10 px-4 py-3 text-sm font-semibold leading-6 text-[#229d13]">
                  Once your information is verified, we will process your refund
                  or provide a replacement in line with our guarantee policy.
                </p>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}