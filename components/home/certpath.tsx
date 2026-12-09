"use client";

import { useEffect, useRef } from "react";
import { Award, BookOpen, ShieldCheck, TrendingUp } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function PathToSuccess() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imageRef.current,
        {
          x: -35,
          opacity: 0,
          scale: 0.96,
        },
        {
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: imageRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        contentRef.current,
        {
          x: 35,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.75,
          delay: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: contentRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        ".success-stat-card",
        {
          y: 24,
          opacity: 0,
          scale: 0.96,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          stagger: 0.08,
          delay: 0.18,
          ease: "power3.out",
          scrollTrigger: {
            trigger: statsRef.current,
            start: "top 90%",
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
      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 sm:px-6 md:px-8 lg:grid-cols-[45fr_55fr] lg:gap-12 lg:px-10 xl:gap-16 xl:px-14">
        {/* Left Image Composition */}
        <div ref={imageRef} className="relative mx-auto w-full max-w-[560px] lg:mx-0">
          <div className="relative min-h-[430px] sm:min-h-[500px]">
            {/* Main Image */}
            <div className="absolute left-0 top-0 z-10 w-[68%] overflow-hidden rounded-[28px] border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10 sm:w-[62%]">
              <img
                src="/smily-girl.jpg"
                alt="Student learning"
                className="h-[280px] w-full rounded-2xl object-cover sm:h-[340px]"
              />
            </div>

            {/* Secondary Image */}
            <div className="absolute bottom-8 right-0 z-20 w-[78%] overflow-hidden rounded-[28px] border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/15 sm:w-[74%]">
              <img
                src="/graduate-couple.jpg"
                alt="Successful certification students"
                className="h-[190px] w-full rounded-2xl object-cover sm:h-[240px]"
              />

              <div className="mt-4 space-y-2 px-1 pb-1">
                <div className="h-2 w-3/5 rounded-full bg-slate-200" />
                <div className="h-2 w-2/5 rounded-full bg-slate-100" />
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute bottom-0 left-4 z-30 w-[230px] rounded-2xl border border-[#65be08]/20 bg-white/95 px-4 py-4 shadow-xl shadow-slate-900/10 backdrop-blur-md sm:left-8">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#65be08]/10 ring-1 ring-[#65be08]/20">
                  <Award className="h-5 w-5 text-[#229d13]" />
                </div>

                <div>
                  <p className="text-lg font-extrabold leading-none text-[#229d13]">
                    100%
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-600">
                    Success Focused
                  </p>
                </div>
              </div>
            </div>

            {/* Small Decorative Card */}
            <div className="absolute right-4 top-10 z-30 hidden rounded-2xl border border-[#65be08]/20 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md sm:block">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#229d13]" />
                <span className="text-xs font-bold text-slate-700">
                  Verified Content
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div ref={contentRef} className="w-full">
          <div className="mb-5 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
            <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
            <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
              Your Certification Partner
            </span>
          </div>

          <h2 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[48px] lg:leading-[58px]">
            Meet{" "}
            <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
              ExamsPilot
            </span>
            – Built for Certification Success
          </h2>

<div className="mt-6 space-y-5">
  <p className="text-sm font-medium leading-7 text-slate-600 sm:text-base">
    We know exactly how it feels to sit with a pile of study guides and still
    feel completely unprepared the night before your exam. That frustration is
    precisely why{" "}
    <a
      href="https://www.examspilot.com/"
      className="font-semibold text-[#229d13] hover:underline"
    >
      ExamsPilot
    </a>{" "}
    exists.
  </p>

  <p className="text-sm font-medium leading-7 text-slate-600 sm:text-base">
    We're not just another PDF download site. Behind{" "}
    <a
      href="https://www.examspilot.com/"
      className="font-semibold text-[#229d13] hover:underline"
    >
      ExamsPilot
    </a>{" "}
    is a team of certified professionals and educators who genuinely believe
    that the right preparation material makes all the difference. Every
    question in our library has been carefully reviewed, verified, and updated
    to match the latest exam objectives — not last year's version.
  </p>

  <p className="text-sm font-medium leading-7 text-slate-600 sm:text-base">
    Whether you're chasing your first AWS certification, preparing for a
    Microsoft Azure exam, or pushing for that CompTIA badge you've had on your
    list — we have the material to get you there. No fluff. No recycled dumps.
    Just real prep that actually works.
  </p>
</div>

          {/* Stats / Features */}
          <div
            ref={statsRef}
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div className="success-stat-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-lg hover:shadow-[#65be08]/10">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#65be08]/10">
                <BookOpen className="h-5 w-5 text-[#229d13]" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-950">
                Updated Material
              </h3>
              <p className="mt-1 text-xs font-medium leading-5 text-slate-500">
                Latest exam-focused PDFs aligned with current certification objectives.
              </p>
            </div>

            <div className="success-stat-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-lg hover:shadow-[#65be08]/10">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#65be08]/10">
                <ShieldCheck className="h-5 w-5 text-[#229d13]" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-950">
                Verified Q&amp;A
              </h3>
              <p className="mt-1 text-xs font-medium leading-5 text-slate-500">
                Each question reviewed by certified professionals for accuracy and reliability.
              </p>
            </div>

            <div className="success-stat-card rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-lg hover:shadow-[#65be08]/10">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#65be08]/10">
                <TrendingUp className="h-5 w-5 text-[#229d13]" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-950">
                Career Growth
              </h3>
              <p className="mt-1 text-xs font-medium leading-5 text-slate-500">
                Resources built for real-world professionals who take their certifications seriously.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}