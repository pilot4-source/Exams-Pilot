"use client";

import { useEffect, useRef } from "react";
import {
  BadgeCheck,
  BookOpenCheck,
  Globe2,
  GraduationCap,
  HeartHandshake,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const statistics = [
  {
    value: "80+",
    label: "Countries Reached",
    text: "Learners worldwide use ExamsPilot to prepare for professional certifications.",
    icon: Globe2,
  },
  {
    value: "6,000+",
    label: "Certifications Covered",
    text: "Preparation material across leading technology vendors and career paths.",
    icon: BookOpenCheck,
  },
  {
    value: "99%",
    label: "Success Rate",
    text: "A reflection of quality preparation combined with committed learners.",
    icon: BadgeCheck,
  },
  {
    value: "Continuous",
    label: "Content Updates",
    text: "Materials are reviewed whenever vendors revise their certification exams.",
    icon: RefreshCcw,
  },
];

const principles = [
  {
    title: "Verified by Professionals",
    text: "Every piece of content is reviewed by certified professionals who understand the exam objectives, formats, and subject matter.",
    icon: ShieldCheck,
  },
  {
    title: "Always Up to Date",
    text: "Our team continuously monitors vendor changes so learners do not waste time preparing with outdated material.",
    icon: RefreshCcw,
  },
  {
    title: "Built Around Learners",
    text: "We simplify exam preparation so professionals can study with clarity, confidence, and a clear path forward.",
    icon: Users,
  },
  {
    title: "Honest and Accountable",
    text: "We focus on useful, reliable preparation rather than shortcuts, exaggerated promises, or unnecessary complexity.",
    icon: HeartHandshake,
  },
];

const vendors = [
  "Amazon AWS",
  "Microsoft Azure",
  "Cisco",
  "CompTIA",
  "VMware",
  "Oracle",
  "And many more",
];

export default function AboutPage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const storyRef = useRef<HTMLElement | null>(null);
  const statsRef = useRef<HTMLElement | null>(null);
  const valuesRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const metaTitle =
      "About ExamsPilot | Trusted Certification Exam Preparation Platform";

    const metaDescription =
      "Learn about ExamsPilot — a platform built by certified professionals to help learners worldwide pass their IT certification exams with verified, updated study material.";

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
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
        }
      );

      const sections = [
        storyRef.current,
        statsRef.current,
        valuesRef.current,
        closingRef.current,
      ];

      sections.forEach((section) => {
        if (!section) return;

        gsap.fromTo(
          section,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 86%",
            },
          }
        );
      });

      gsap.fromTo(
        ".about-stat-card",
        { y: 26, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: statsRef.current,
            start: "top 84%",
          },
        }
      );

      gsap.fromTo(
        ".about-value-card",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: valuesRef.current,
            start: "top 84%",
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
        <div className="pointer-events-none absolute left-1/2 top-0 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-[#65be08]/10 blur-[120px]" />

        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* Hero */}
          <header
            ref={heroRef}
            className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-md sm:p-7 lg:p-10"
          >
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#65be08]/10 blur-3xl" />

            <div className="relative grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
              <div>
                <div className="mb-5 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                  <Sparkles className="mr-2 h-4 w-4 text-[#229d13]" />

                  <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
                    About ExamsPilot
                  </span>
                </div>

                <h1 className="max-w-4xl text-[31px] font-extrabold leading-[39px] tracking-[-0.035em] text-slate-950 sm:text-[42px] sm:leading-[52px] lg:text-[54px] lg:leading-[64px]">
                  Who We Are and{" "}
                  <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                    Why We Built This
                  </span>
                </h1>

                <p className="mt-5 max-w-3xl text-base font-semibold leading-8 text-slate-700 sm:text-lg">
                  Certifications open doors. We&apos;re here to help you walk
                  through them.
                </p>

                <p className="mt-4 max-w-3xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
                  ExamsPilot was built to make certification preparation more
                  accurate, reliable, and useful for learners around the world.
                </p>
              </div>

              <aside className="rounded-[28px] border border-[#65be08]/20 bg-gradient-to-br from-[#65be08]/15 to-white p-5 sm:p-6">
                <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white text-[#229d13] shadow-sm">
                  <GraduationCap className="h-7 w-7" />
                </div>

                <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-950">
                  Smarter Exam Preparation
                </h2>

                <p className="mt-3 text-sm font-medium leading-7 text-slate-600">
                  We are not a shortcut. We provide a smarter path to the same
                  destination through verified material, continuous updates,
                  and focused preparation.
                </p>
              </aside>
            </div>
          </header>

          {/* Our Story */}
          <section
            ref={storyRef}
            className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-stretch"
          >
            <article className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
              <div className="mb-5 inline-flex items-center rounded-full bg-[#65be08]/10 px-4 py-2">
                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  Our Story
                </span>
              </div>

              <div className="space-y-5 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                <p>
                  ExamsPilot was built out of a simple but deeply felt
                  frustration — the kind that comes from spending weeks
                  preparing for a certification exam using material that turns
                  out to be outdated, inaccurate, or just plain unhelpful.
                  We&apos;ve been there. And we decided to do something about
                  it.
                </p>

                <p>
                  Today, ExamsPilot is a trusted preparation platform used by
                  learners in over 80 countries. We cover more than 6,000
                  certifications across some of the most sought-after vendors
                  in the IT world.
                </p>

                <p>
                  Every piece of content on our platform is reviewed by
                  certified professionals who understand what learners need to
                  know and how certification exams are structured.
                </p>
              </div>
            </article>

            <aside className="flex flex-col justify-between rounded-[28px] border border-slate-200 bg-slate-950 p-5 text-white shadow-sm sm:p-7 lg:p-8">
              <div>
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#65be08] text-white">
                  <Target className="h-6 w-6" />
                </div>

                <p className="text-xs font-bold uppercase tracking-[2px] text-[#65be08]">
                  Our Purpose
                </p>

                <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em]">
                  Help learners prepare the right way.
                </h2>

                <p className="mt-4 text-sm font-medium leading-7 text-slate-300">
                  We reduce uncertainty by giving learners clear, relevant, and
                  regularly reviewed preparation resources.
                </p>
              </div>

              <p className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-sm font-semibold leading-6 text-slate-200">
                Better preparation creates stronger confidence, better exam
                performance, and more career opportunities.
              </p>
            </aside>
          </section>

          {/* Statistics */}
          <section ref={statsRef} className="mt-14">
            <div className="mb-8 max-w-3xl">
              <div className="mb-4 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  ExamsPilot Today
                </span>
              </div>

              <h2 className="text-[28px] font-extrabold leading-[36px] tracking-[-0.03em] text-slate-950 sm:text-[36px] sm:leading-[46px]">
                Trusted preparation with global reach
              </h2>

              <p className="mt-3 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                Our platform supports learners across countries, certification
                vendors, and professional technology paths.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
              {statistics.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    key={item.label}
                    className="about-stat-card group relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10 sm:p-6"
                  >
                    <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] to-[#65be08]" />

                    <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13] ring-1 ring-[#65be08]/20">
                      <Icon className="h-6 w-6" />
                    </div>

                    <p className="text-3xl font-extrabold tracking-[-0.04em] text-slate-950">
                      {item.value}
                    </p>

                    <h3 className="mt-2 text-base font-extrabold text-[#229d13]">
                      {item.label}
                    </h3>

                    <p className="mt-3 text-sm font-medium leading-6 text-slate-600">
                      {item.text}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Vendors and Updates */}
          <section className="mt-14 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 inline-flex items-center rounded-full bg-[#65be08]/10 px-4 py-2">
                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  Leading Vendors
                </span>
              </div>

              <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-950">
                Certifications that support real career goals
              </h2>

              <div className="mt-6 flex flex-wrap gap-3">
                {vendors.map((vendor) => (
                  <span
                    key={vendor}
                    className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-bold text-slate-700"
                  >
                    {vendor}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-[#65be08]/20 bg-[#65be08]/10 p-5 sm:p-7">
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-white text-[#229d13] shadow-sm">
                <RefreshCcw className="h-6 w-6" />
              </div>

              <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-950">
                Updated when certification exams change
              </h2>

              <p className="mt-4 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                Our team monitors certification updates continuously. When
                vendors revise their exam objectives, restructure their
                question formats, or update scoring criteria, our content is
                reviewed and updated too — usually within days.
              </p>

              <p className="mt-4 text-sm font-semibold leading-7 text-[#229d13] sm:text-base">
                You should never have to prepare using last year&apos;s version
                of an exam.
              </p>
            </div>
          </section>

          {/* Values */}
          <section ref={valuesRef} className="mt-14">
            <div className="mb-8 max-w-3xl">
              <div className="mb-4 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  What We Believe
                </span>
              </div>

              <h2 className="text-[28px] font-extrabold leading-[36px] tracking-[-0.03em] text-slate-950 sm:text-[36px] sm:leading-[46px]">
                Quality preparation requires trust
              </h2>

              <p className="mt-3 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                We take the responsibility of supporting professional learners
                seriously.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {principles.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    key={item.title}
                    className="about-value-card rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#65be08]/50 hover:shadow-lg sm:p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13]">
                        <Icon className="h-6 w-6" />
                      </div>

                      <div>
                        <h3 className="text-lg font-extrabold text-slate-950">
                          {item.title}
                        </h3>

                        <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Closing */}
          <section
            ref={closingRef}
            className="mt-14 overflow-hidden rounded-[32px] bg-slate-950 p-5 text-white shadow-xl sm:p-8 lg:p-10"
          >
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="max-w-4xl">
                <p className="text-xs font-bold uppercase tracking-[2px] text-[#65be08]">
                  Prepare with confidence
                </p>

                <h2 className="mt-3 text-[28px] font-extrabold leading-[36px] tracking-[-0.03em] sm:text-[38px] sm:leading-[48px]">
                  Stop wasting time and start preparing the right way.
                </h2>

                <p className="mt-4 text-sm font-medium leading-7 text-slate-300 sm:text-base">
                  Thousands of professionals have used ExamsPilot to move
                  forward in their careers. We are here to help you do the same
                  with focused, verified, and updated preparation material.
                </p>
              </div>

              <div className="grid h-20 w-20 place-items-center rounded-[24px] bg-[#65be08] text-white shadow-lg shadow-[#65be08]/20">
                <GraduationCap className="h-10 w-10" />
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
