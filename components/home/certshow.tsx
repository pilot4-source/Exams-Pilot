import React from "react";
import Link from "next/link";
import Image from "next/image";

const stats = [
  { value: 94, text: "Said the test questions were almost same" },
  { value: 97, text: "Passed the exams with the material" },
  { value: 98, text: "Found the study guides effective and helpful" },
];

export const Window = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#121b29]">
      {/* Background Images */}
      <div className="absolute inset-0 sm:hidden">
        <Image src="/sm.png" alt="Background Mobile" fill sizes="100vw" className="object-cover object-center" />
      </div>

      <div className="absolute inset-0 hidden md:block lg:hidden">
        <Image src="/md.png" alt="Background Tablet" fill sizes="100vw" className="object-cover object-center" />
      </div>

      <div className="absolute inset-0 hidden lg:block">
        <Image src="/lg.png" alt="Background Desktop" fill sizes="100vw" className="object-cover object-center" />
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-[#121b29]/55" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121b29]/95 via-[#121b29]/75 to-[#65be08]/10" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#65be08]/25 to-transparent" />

      <div className="relative mx-auto flex min-h-[620px] w-full max-w-[1440px] flex-col justify-center px-4 py-14 sm:px-6 md:min-h-[680px] md:px-8 lg:min-h-[720px] lg:px-10 xl:px-14">
        <div className="mx-auto w-full max-w-3xl text-center lg:mx-0 lg:max-w-4xl lg:text-left">
          <h1 className="text-[32px] font-extrabold leading-[40px] tracking-[-0.03em] text-white sm:text-[44px] sm:leading-[54px] ">
            Learn Smarter, Prepare Better, Pass Your Certification Exams
          </h1>

          <p className="mx-auto mt-5 max-w-3xl break-words text-sm font-extrabold uppercase leading-6 tracking-[2px] text-[#65be08] sm:text-base md:text-lg lg:mx-0">
            Welcome to ExamsPilot – Your Gateway to IT Certification Success
          </p>

          <p className="mx-auto mt-5 max-w-3xl text-sm font-sold leading-7 text-white/90 sm:text-sm lg:mx-0 ">
            Stop wasting time on outdated study guides. ExamsPilot provides
            high-quality practice questions, clear explanations, and up-to-date
            preparation material designed to match real certification exam
            patterns.
          </p>

          {/* Stats */}
          <div className="mt-4 grid w-full gap-5 sm:mx-auto sm:w-[70%] sm:grid-cols-1 md:w-full md:grid-cols-3 lg:mx-0">
            {stats.map((item) => (
              <div
                key={item.value}
                className="group flex items-center justify-center gap-4 rounded-2xl p-2 transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 lg:justify-start"
              >
                <div
                  className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110"
                  style={{
                    background: `conic-gradient(#65be08 ${
                      item.value * 3.6
                    }deg, rgba(255,255,255,0.22) 0deg)`,
                  }}
                >
                  <div className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#121b29] text-sm font-bold text-white">
                    {item.value}%
                  </div>
                </div>

                <p className="max-w-[230px] text-left text-sm font-md leading-5 text-white sm:text-center md:text-left">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="mt-4 flex w-full flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              prefetch={true}
              href="/exams"
              className="inline-flex w-full items-center justify-center rounded-full bg-[#65be08] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:bg-[#229d13] hover:shadow-[#65be08]/30 sm:w-auto"
            >
              Start Preparing
            </Link>

            <Link
              prefetch={true}
              href="/exams"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/30 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:border-[#65be08] hover:bg-[#65be08] sm:w-auto"
            >
              Explore Vendors
            </Link>
          </div>

          {/* Signup Text */}
          <div className="mt-8 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center lg:justify-start lg:text-left">
            <div className="flex -space-x-3 transition-transform duration-300 hover:scale-105">
              <img
                src="/one.jpg"
                alt="User"
                className="h-9 w-9 rounded-full border-2 border-white object-cover"
              />
              <img
                src="/two.jpg"
                alt="User"
                className="h-9 w-9 rounded-full border-2 border-white object-cover"
              />
              <img
                src="/three.jpg"
                alt="User"
                className="h-9 w-9 rounded-full border-2 border-white object-cover"
              />
            </div>

            <p className="text-sm font-bold leading-6 text-white ">
              225 People Signed up in the Last 24H
              <span className="mx-2 hidden sm:inline">•</span>
              <span className="mx-2 hidden sm:inline">•</span>
              <span className="block sm:inline">1000+ Exams</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Window;