"use client";

import { useEffect, useRef } from "react";
import {
  CheckCircle2,
  Download,
  FileCheck2,
  RefreshCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const points = [
  {
    title: "Real Exam Questions",
    text: "Our questions are built from actual exam patterns, not generic filler content. Every question is designed to reflect exactly what the real certification exam tests — so you feel confident on test day.",
    icon: FileCheck2,
  },
  {
    title: "Always Up to Date",
    text: "Certification exams keep changing, and we keep our content updated. Our team regularly checks vendor updates so your study material always stays relevant.",
    icon: ShieldCheck,
  },
  {
    title: "Expert-Verified Content",
    text: "Every single question goes through a review by certified professionals before it reaches you. Accuracy isn't an afterthought for us — it's the foundation everything is built on.",
    icon: RefreshCcw,
  },
  {
    title: "Instant Download Access",
    text: "No waiting around. The moment your payment clears, your PDF study material is ready to download. Study on your phone, tablet, or laptop — wherever, whenever.",
    icon: Download,
  },
  {
    title: "Globally Trusted",
    text: "Learners from 80+ countries have used ExamsPilot to clear their certifications. When that many people trust a platform, it means something.",
    icon: Users,
  },
];

export default function WhyChoose() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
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
            trigger: headingRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        ".why-card",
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
            trigger: cardsRef.current,
            start: "top 88%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-slate-50 pb-14 sm:pb-16 lg:pb-20"
    >
      {/* Background Glow */}
      
      

      {/* Same alignment as navbar */}
      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        {/* Heading */}
        <div ref={headingRef} className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
            <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
              Why ExamsPilot?
            </span>
          </div>

          <h2 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[48px] lg:leading-[58px]">
            5 Reasons Thousands of Learner Choose {" "}
            <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
              ExamsPilot
            </span>

          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
          ExamsPilot gives you simple and clear practice questions with instant access, so you can prepare for your exam with confidence.
          </p>
        </div>

        {/* Cards */}
        <div
          ref={cardsRef}
          className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 xl:grid-cols-5 xl:gap-5"
        >
          {points.map((point, index) => {
            const Icon = point.icon;

            return (
              <article
                key={`${point.title}-${index}`}
                className="why-card group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10"
              >
                {/* Top Accent */}
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

                {/* Soft Circle */}
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#65be08]/10 transition-all duration-300 group-hover:scale-125 group-hover:bg-[#65be08]/15" />

                <div className="relative z-10">
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#65be08]/10 text-[#229d13] ring-1 ring-[#65be08]/20">
                    <Icon className="h-6 w-6" />
                  </div>

                 
                  <h3 className="text-lg font-extrabold leading-6 tracking-[-0.02em] text-slate-950 transition-colors duration-300 group-hover:text-[#229d13]">
                    {point.title}
                  </h3>

                  <p className="mt-3 text-sm font-medium leading-6 text-slate-600">
                    {point.text}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}