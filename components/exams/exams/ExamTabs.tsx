"use client";

import { useEffect, useRef, useState } from "react";
import type { Exam } from "@/lib/catalog";
import { gsap } from "gsap";
import ExamReviews from "@/components/ExamReviews";

type TabType = "info" | "reviews" | "faq";

export default function ExamTabs({
  exam,
  examCode,
  examYear,
}: {
  exam: Exam;
  examCode: string;
  examYear: number;
}) {
  const [tab, setTab] = useState<TabType>("info");

  const tabContentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!tabContentRef.current) return;

    gsap.fromTo(
      tabContentRef.current,
      {
        y: 18,
        opacity: 0,
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: "power3.out",
      }
    );
  }, [tab]);

  const tabButtonClass = (active: boolean) =>
    [
      "relative inline-flex min-w-fit items-center justify-center rounded-full px-4 py-2.5 text-xs font-bold transition-all duration-300 sm:px-5 sm:text-sm",
      active
        ? "bg-[#65be08] text-white shadow-sm"
        : "bg-slate-50 text-slate-500 hover:bg-[#65be08]/10 hover:text-[#229d13]",
    ].join(" ");

  return (
    <div className="w-full">
      {/* Tabs Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        <nav className="flex w-full gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab("info")}
            className={tabButtonClass(tab === "info") + " cursor-pointer"}
          >
            Exam Information
          </button>

          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={tabButtonClass(tab === "reviews") + " cursor-pointer"}
          >
            Reviews
          </button>

          <button
            type="button"
            onClick={() => setTab("faq")}
            className={tabButtonClass(tab === "faq") + " cursor-pointer"}
          >
            FAQ
          </button>
        </nav>
      </div>

      {/* Tab Body */}
      <div ref={tabContentRef} className="mt-6">
        {tab === "info" && (
          <div className="space-y-6">
            <InfoBlock
              title={`Best Quality ${exam.examcode} Exam Material`}
              text={`If you're looking for accurate, up-to-date ${exam.examcode} exam preparation material, you've landed in the right place. At ExamsPilot, we provide carefully reviewed and regularly updated study content that's actually built to help you succeed in your real ${exam.examcode} – ${exam.examname} exam — not just pass time. Our team of ${exam.follower}-certified professionals works continuously to keep this material aligned with the latest exam syllabus, so every question you study reflects what's actually being tested right now.`}
            />

            <InfoBlock
              title={`How ExamsPilot's ${exam.examcode} Material Helps You in the Actual Exam`}
              text={`Preparing for ${exam.examcode} with limited time? That's exactly the situation we built this material for. Our question bank lets you focus your energy where it matters — covering every topic in the official syllabus without wasting hours on irrelevant content. Many of our learners juggle full-time jobs alongside their certification goals, and our material is designed to make that preparation realistic, not overwhelming.`}
            />

            <InfoBlock
              title="Verified and Continuously Updated Content"
              text={`Our ${exam.follower}-focused content team doesn't just write questions and move on — they actively monitor the official ${exam.examcode} syllabus and update our material whenever something changes. Customer trust matters more to us than cutting corners, which is why every topic in the syllabus is represented in our question bank. You're not just buying a PDF — you're buying material that's been checked against the real exam structure.`}
            />

            <InfoBlock
              title="Detailed Explanations, Not Just Answers"
              text={`A lot of exam material out there gives you a question and an answer — and nothing else. That's not enough to actually learn. Every question in our ${exam.examcode} package comes with a clear explanation of why the answer is correct, so you walk into your exam with real understanding, not guesswork. This is exactly why learners who use our material report feeling more confident, not just more "prepared."`}
            />

            <InfoBlock
              title="24/7 Support, Whenever You Need It"
              text="Running into an issue with your download, your account, or anything else? Our support team is available around the clock. Reach out anytime at support@examspilot.com and we'll help you sort it out quickly."
            />

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#65be08]/50 hover:shadow-lg hover:shadow-[#65be08]/10 sm:p-6 lg:p-7">
              <h2 className="text-[22px] font-extrabold leading-8 tracking-[-0.03em] text-slate-950 sm:text-[28px] sm:leading-9">
                What You Get With ExamsPilot's {exam.examcode} Package
              </h2>
              <div className="mt-3 text-sm font-medium leading-7 text-slate-600 sm:text-base">
                Here's exactly what's included when you choose our {exam.examcode} prep material:
                <ul className="mt-3 list-disc pl-5 space-y-1">
                  <li>Verified, regularly updated exam questions</li>
                  <li>Detailed PDF format with clear, well-explained answers</li>
                  <li>Secure and safe payment processing</li>
                  <li>Lifetime access</li>
                  <li>A strong, proven track record of learner success</li>
                  <li>90 days of free updates after purchase</li>
                  <li>Free demo available before you buy</li>
                  <li>24/7 support from our team</li>
                  <li>Instant access — no waiting after payment</li>
                </ul>
              </div>
            </section>
          </div>
        )}

        {tab === "faq" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
              <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-950 sm:text-3xl mb-6">
                Frequently Asked Questions About {exam.examcode} Exam Preparation
              </h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Q1: What is the best way to prepare for the {exam.examcode} exam?</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">A: The most effective way to prepare for {exam.examcode} is combining official study material with focused practice tests. Going through real exam-style questions repeatedly, understanding the explanation behind each answer, and tracking which topics you're weak in will get you exam-ready faster than passive reading alone.</p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">Q2: How many questions are in the {exam.examcode} exam?</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">A: The official {exam.examcode} – {exam.examname} exam consists of [X] questions, to be completed within [X] minutes. Our practice test mirrors this format so you get comfortable with the real exam structure before exam day.</p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">Q3: Is the ExamsPilot {exam.examcode} practice test updated for {examYear}?</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">A: Yes. Our {exam.examcode} study material and practice exam are reviewed and updated regularly to stay aligned with {exam.follower}'s current exam objectives — so you're never studying outdated content.</p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">Q4: How long does it take to prepare for {exam.examcode}?</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">A: Preparation time varies by experience level, but most candidates need 2 to 4 weeks of consistent study using quality practice tests and study material. If you already have hands-on experience with {exam.follower} tools, this can be shorter.</p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">Q5: Do practice tests actually help pass the {exam.examcode} exam?</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">A: Yes, when used correctly. Practice tests help you get familiar with question formats, identify weak areas, and build the speed needed for time-bound exams. Our {exam.examcode} practice exam is designed to closely reflect the real exam's structure and difficulty.</p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">Q6: Where can I take the {exam.examcode} exam?</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">A: The {exam.examcode} exam is typically delivered through Pearson VUE or an authorized testing center, with both in-person and online proctored options available depending on {exam.follower}'s current policy.</p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">Q7: What topics are covered in the {exam.examcode} study material?</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">A: Our {exam.examcode} study material covers every domain listed in the official {exam.follower} exam blueprint, with question answers and explanations weighted according to each domain's importance in the real exam.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "reviews" && (
          <ExamReviews
            examSlug={exam.slug}
            examTitle={exam.examtitle}
            examCode={exam.examcode}
          />
        )}
      </div>
    </div>
  );
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#65be08]/50 hover:shadow-lg hover:shadow-[#65be08]/10 sm:p-6 lg:p-7">
      <h2 className="text-[22px] font-extrabold leading-8 tracking-[-0.03em] text-slate-950 sm:text-[28px] sm:leading-9">
        {title}
      </h2>

      <p className="mt-3 text-sm font-medium leading-7 text-slate-600 sm:text-base">
        {text}
      </p>
    </section>
  );
}