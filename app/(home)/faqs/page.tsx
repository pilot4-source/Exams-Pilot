import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  MessageCircle,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/* =========================================================
   PAGE METADATA
========================================================= */

export const metadata: Metadata = {
  title: "ExamsPilot FAQ | Exam Prep Questions Answered",

  description:
    "Have questions about ExamsPilot? Find answers about our exam material, download process, updates, guarantee, and more.",

  keywords: [
    "ExamsPilot FAQ",
    "exam preparation questions",
    "certification exam questions",
    "certification study material",
    "exam PDF download",
    "exam preparation help",
    "updated exam questions",
    "ExamsPilot support",
  ],

  applicationName: "ExamsPilot",

  authors: [
    {
      name: "ExamsPilot",
    },
  ],

  creator: "ExamsPilot",
  publisher: "ExamsPilot",

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "ExamsPilot",
    title: "ExamsPilot FAQ | Exam Prep Questions Answered",
    description:
      "Have questions about ExamsPilot? Find answers about our exam material, download process, updates, guarantee, and more.",
  },

  twitter: {
    card: "summary_large_image",
    title: "ExamsPilot FAQ | Exam Prep Questions Answered",
    description:
      "Have questions about ExamsPilot? Find answers about our exam material, download process, updates, guarantee, and more.",
  },

  category: "Education",
};

/* =========================================================
   FAQ CONTENT
========================================================= */

const faqs = [
  {
    question: "Are the exam questions on ExamsPilot real?",
    answer:
      "Our questions are built from actual exam patterns and thoroughly reviewed by certified professionals. We don't just collect questions — we verify them against real exam objectives before they ever reach you.",
  },
  {
    question: "How often is the material updated?",
    answer:
      "Our team monitors all major vendor certification changes on an ongoing basis. When an exam gets updated, we update our material — typically within a few days, not weeks.",
  },
  {
    question: "Do I get instant access after purchasing?",
    answer:
      "Yes. As soon as your payment is confirmed, your PDF study material is available for download immediately. There is no waiting and no manual delivery.",
  },
  {
    question: "What certifications do you cover?",
    answer:
      "We cover certifications from major vendors including Amazon AWS, Microsoft, Cisco, CompTIA, VMware, Oracle, Salesforce, Google Cloud, and many more.",
  },
  {
    question: "Is ExamsPilot legit?",
    answer:
      "Absolutely. ExamsPilot is a legitimate and professional resource that helps candidates prepare for certification exams through authentic, carefully reviewed, and regularly updated study materials.",
  },
  {
    question: "What if the material isn't what I expected?",
    answer:
      "We stand behind the material we provide. If you have concerns about its accuracy or completeness, contact our support team and we will review the issue directly.",
  },
  {
    question: "Can I use ExamsPilot on my phone or tablet?",
    answer:
      "Absolutely. Our PDFs work on phones, tablets, laptops, and desktop computers. You can download the material once and study wherever it is convenient for you.",
  },
  {
    question: "How is ExamsPilot different from free dump sites?",
    answer:
      "Free dump sites often recycle old or unverified questions without proper accuracy checks or updates. ExamsPilot questions are reviewed, explained, and kept current so learners can prepare with greater confidence.",
  },
  {
    question: "Is there a free trial available?",
    answer:
      "We do not currently offer a free trial. However, you can browse our full exam library and vendor list before purchasing to find the material relevant to your certification.",
  },
];

/* =========================================================
   FAQ STRUCTURED DATA
========================================================= */

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",

  mainEntity: faqs.map((item) => ({
    "@type": "Question",
    name: item.question,

    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

/* =========================================================
   FAQ PAGE
========================================================= */

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-white">
      <section className="relative w-full overflow-hidden bg-slate-50 py-14 sm:py-16 lg:py-20">
        {/* Background decoration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[#65be08]/5 blur-3xl sm:h-96 sm:w-96"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-[#229d13]/5 blur-3xl sm:h-96 sm:w-96"
        />

        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* =================================================
              HEADING
          ================================================= */}

          <header className="mx-auto max-w-4xl text-center">
            <div className="mb-4 inline-flex items-center justify-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

              <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
                Help Center
              </span>
            </div>

            <h1 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px] lg:text-[48px] lg:leading-[58px]">
              Frequently Asked Questions
              <span className="mt-1 block bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                Everything You Need to Know
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
              Have questions about ExamsPilot? Find answers about our exam
              material, download process, updates, guarantee, and more.
            </p>
          </header>

          {/* =================================================
              FAQ AREA
          ================================================= */}

          <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 items-start gap-6 lg:mt-14 lg:grid-cols-[0.75fr_1.25fr] lg:gap-8">
            {/* Left information card */}

            <aside className="h-fit overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm lg:sticky lg:top-24">
              <div className="p-5 sm:p-6 lg:p-7">
                <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13] ring-1 ring-[#65be08]/20">
                  <HelpCircle className="h-7 w-7" />
                </div>

                <h2 className="text-xl font-extrabold tracking-[-0.03em] text-slate-950 sm:text-2xl">
                  Need quick answers?
                </h2>

                <p className="mt-3 text-sm font-medium leading-7 text-slate-600">
                  Browse our frequently asked questions to understand how
                  ExamsPilot helps learners prepare with updated exam PDFs and
                  certification study materials.
                </p>

                {/* Benefits */}

                <div className="mt-6 space-y-3 border-t border-slate-100 pt-6">
                  {[
                    "Updated certification material",
                    "Instant PDF download access",
                    "Multiple certification vendors",
                  ].map((benefit) => (
                    <div
                      key={benefit}
                      className="flex items-center gap-3 text-sm font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#229d13]" />

                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                {/* Contact box */}

                <div className="mt-7 rounded-2xl border border-[#65be08]/15 bg-[#65be08]/10 p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#229d13] shadow-sm">
                      <MessageCircle className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#229d13]">
                        Still have questions?
                      </p>

                      <p className="mt-1 text-xs font-medium leading-5 text-slate-600">
                        Contact our support team and we will guide you.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/contact"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#229d13] px-4 py-3 text-xs font-bold uppercase tracking-wide text-white transition-all duration-300 hover:bg-[#65be08] hover:shadow-lg hover:shadow-[#65be08]/20"
                  >
                    Contact Support
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* =================================================
                ACCORDION
            ================================================= */}

            <Accordion
              type="single"
              collapsible
              defaultValue="faq-1"
              className="space-y-4"
            >
              {faqs.map((item, index) => (
                <AccordionItem
                  key={item.question}
                  value={`faq-${index + 1}`}
                  className="group overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-[#65be08]/60 hover:shadow-lg hover:shadow-[#65be08]/10 data-[state=open]:border-[#65be08]/60 data-[state=open]:shadow-lg data-[state=open]:shadow-[#65be08]/10 sm:rounded-[22px]"
                >
                  <AccordionTrigger className="flex w-full items-center gap-3 px-4 py-5 text-left hover:no-underline sm:gap-4 sm:px-6 sm:py-6 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0 [&>svg]:text-slate-400 [&>svg]:transition-colors [&>svg]:duration-300 data-[state=open]:[&>svg]:text-[#229d13]">
                    <span className="inline-flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full bg-[#65be08]/10 text-[11px] font-extrabold text-[#229d13] ring-1 ring-[#65be08]/20 sm:h-10 sm:min-w-10 sm:text-xs">
                      Q{index + 1}
                    </span>

                    <span className="min-w-0 flex-1 pr-1 text-sm font-extrabold leading-6 text-slate-950 sm:text-base">
                      {item.question}
                    </span>
                  </AccordionTrigger>

                  <AccordionContent className="px-4 pb-5 pt-0 sm:px-6 sm:pb-6">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4 sm:ml-14 sm:px-5 sm:py-5">
                      <p className="text-sm font-medium leading-7 text-slate-600 sm:text-[15px]">
                        {item.answer}
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* FAQ schema for search engines */}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
          }}
        />
      </section>
    </main>
  );
}