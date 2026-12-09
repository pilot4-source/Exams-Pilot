"use client";

import React, { useEffect, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation, Autoplay } from "swiper/modules";
import { Star, Quote, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

gsap.registerPlugin(ScrollTrigger);

const reviews = [
  {
    name: "AZ-104 Learner",
    role: "Verified Pass",
    content:
      "I had tried two other platforms before ExamsPilot and honestly gave up hope. Then a friend recommended this, and the difference was night and day. I passed my AZ-104 on the very first attempt.",
    rating: 5,
  },
  {
    name: "AWS SAA-C03 Learner",
    role: "Verified Pass",
    content:
      "The AWS SAA-C03 questions were incredibly accurate. What set it apart were the detailed explanations — it didn't just tell me the right answer; it actually taught me the concept behind it.",
    rating: 5,
  },
  {
    name: "Cisco Learner",
    role: "Verified Pass",
    content:
      "The best part about ExamsPilot is that the material is always fresh. I studied for my Cisco exam knowing I wasn't working with something outdated, and that peace of mind made a real difference.",
    rating: 5,
  },
  {
    name: "CLF-C02 Learner",
    role: "Verified Pass",
    content:
      "I cleared my CLF-C02 on the first try. The questions were crystal clear, and the explanations actually made sense — not the usual copy-paste content you find elsewhere.",
    rating: 5,
  },
  {
    name: "CompTIA Learner",
    role: "Verified Pass",
    content:
      "I was struggling with my CompTIA preparation until I found ExamsPilot. The practice questions helped me understand the exam format clearly, and I finally passed with confidence on my first attempt.",
    rating: 5,
  },
  {
    name: "Verified Learner",
    role: "Verified Pass",
    content:
      "ExamsPilot made my preparation much easier than I expected. The questions were clear and focused, which helped me identify my weak areas and improve quickly. I passed my exam without stress.",
    rating: 5,
  },
  {
    name: "Verified Learner",
    role: "Verified Pass",
    content:
      "I really liked how the material is structured. It doesn't feel overwhelming, and each topic is explained in a simple way. It helped me stay consistent with my study plan.",
    rating: 5,
  },
  {
    name: "Verified Learner",
    role: "Verified Pass",
    content:
      "What I liked most was the confidence it gave me. I wasn't guessing anymore — I actually understood the concepts behind each question before my exam.",
    rating: 5,
  },
  {
    name: "Verified Learner",
    role: "Verified Pass",
    content:
      "The practice questions are very exam-focused and helped me become familiar with the question style. That made a big difference on the actual test day.",
    rating: 5,
  },
  {
    name: "Verified Learner",
    role: "Verified Pass",
    content:
      "I was skeptical at first, but ExamsPilot turned out to be really helpful. The explanations are simple and make it easy to remember key concepts during revision.",
    rating: 5,
  },
];

export default function CertReview() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const swiperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleRef.current,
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
            trigger: titleRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        swiperRef.current,
        {
          y: 35,
          opacity: 0,
          scale: 0.98,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          delay: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: swiperRef.current,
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
    <div
  ref={titleRef}
  className="mx-auto mb-10 max-w-3xl text-center sm:mb-12 lg:mb-14"
>
  <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
    <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

    <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
      Testimonials
    </span>
  </div>

  <h2 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[48px] lg:leading-[58px]">
    Real Students.{" "}
    <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
      Real Results.
    </span>{" "}
    Real Stories.
  </h2>

  <p className="mx-auto mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
    Genuine feedback from learners who used ExamsPilot to prepare, build
    confidence and successfully complete their certification exams.
  </p>
</div>

        {/* Swiper */}
        <div ref={swiperRef} className="relative">
          <Swiper
            modules={[Pagination, Navigation, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            pagination={{
              clickable: true,
              dynamicBullets: true,
            }}
            navigation={{
              prevEl: ".review-prev",
              nextEl: ".review-next",
            }}
            autoplay={{
              delay: 5000,
              disableOnInteraction: false,
            }}
            breakpoints={{
              640: {
                slidesPerView: 1,
                spaceBetween: 20,
              },
              768: {
                slidesPerView: 2,
                spaceBetween: 22,
              },
              1280: {
                slidesPerView: 3,
                spaceBetween: 24,
              },
            }}
            className="!px-1 !pb-14 sm:!px-2"
          >
            {reviews.map((review, index) => (
              <SwiperSlide key={`${review.name}-${index}`} className="h-auto">
                <article className="group flex h-full min-h-[320px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10 sm:p-6">
                  {/* Top Accent */}
                  <div className="-mx-5 -mt-5 mb-5 h-1 bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08] sm:-mx-6 sm:-mt-6" />

                  {/* User */}
                  <div className="mb-6 flex items-center gap-4">
                    <img
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                        review.name
                      )}&background=F3FFF5&color=166534&bold=true`}
                      alt={review.name}
                      className="h-12 w-12 shrink-0 rounded-full border-2 border-[#65be08]"
                    />

                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-extrabold text-slate-950">
                        {review.name}
                      </h4>

                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-[#65be08] text-[#65be08]"
                          />
                        ))}

                   
                      </div>
                    </div>
                  </div>

                  {/* Quote */}
                  <blockquote className="relative flex-1">
                    <Quote className="absolute -left-1 -top-2 h-9 w-9 text-[#65be08]/15" />

                    <p className="relative pl-1 text-sm font-medium leading-7 text-slate-600 sm:text-[15px]">
                      “{review.content}”
                    </p>
                  </blockquote>

                  {/* Footer */}
                  <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#65be08]/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[#229d13]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Pass
                    </div>

                    <span className="h-2 w-2 rounded-full bg-[#65be08]" />
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Navigation */}
          <button
            type="button"
            aria-label="Previous review"
            className="review-prev absolute left-0 top-1/2 z-10 hidden h-11 w-11 -translate-x-4 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition-all duration-300 hover:border-[#65be08]/60 hover:bg-[#65be08] hover:text-white lg:flex"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            type="button"
            aria-label="Next review"
            className="review-next absolute right-0 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 translate-x-4 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition-all duration-300 hover:border-[#65be08]/60 hover:bg-[#65be08] hover:text-white lg:flex"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </div>
    </section>
  );
}