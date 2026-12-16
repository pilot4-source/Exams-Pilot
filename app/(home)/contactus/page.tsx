"use client";

import { useEffect, useRef, useState } from "react";
import {
  Mail,
  MapPin,
  Facebook,
  Instagram,
  User,
  MessageSquare,
  SendHorizontal,
  Type,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

gsap.registerPlugin(ScrollTrigger);

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/examspilot_/",
    icon: Instagram,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61591571468940",
    icon: Facebook,
  },
];

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string>("");

  const sectionRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);

  /* Contact page metadata */
  useEffect(() => {
    const metaTitle = "Contact ExamsPilot | 24/7 Exam Prep Support";

    const metaDescription =
      "Have a question about an exam, your order, or anything else? ExamsPilot support is available 24/7. Reach out and we'll get back to you fast.";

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
    let active = true;
    createSupabaseBrowserClient().auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error && error.name !== "AuthSessionMissingError" && error.status !== 401) {
        console.error("Could not verify the contact-form session.", error);
        return;
      }
      setCurrentUserEmail(
        data.user?.email_confirmed_at ? data.user.email ?? "" : "",
      );
    }).catch((error: unknown) => {
      console.error("Could not verify the contact-form session.", error);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        leftRef.current,
        {
          x: -35,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: leftRef.current,
            start: "top 85%",
          },
        }
      );

      gsap.fromTo(
        rightRef.current,
        {
          x: 35,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          delay: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: rightRef.current,
            start: "top 85%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);

    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      subject: String(form.get("subject") || ""),
      message: String(form.get("message") || ""),
      website: String(form.get("website") || ""),
      loggedInEmail: currentUserEmail || null,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Message sent successfully ✅");
        e.currentTarget.reset();
      } else {
        const response = await res.json().catch(() => ({}));
        toast.error(response.error || "Failed to send message ❌");
      }
    } catch {
      toast.error("Failed to send message ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-slate-50 py-14 sm:py-16 lg:py-20"
    >
      {/* Same navbar alignment */}
      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_0.9fr] lg:gap-10">
          {/* LEFT */}
          <div
            ref={leftRef}
            className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur-md sm:p-7 lg:p-9"
          >
            {/* Top Accent */}
            <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

            {/* Soft Glow */}
            <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#65be08]/10 blur-3xl" />

            <div className="relative z-10">
              <div className="mb-5 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                  Contact Us
                </span>
              </div>

              <h1 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px]">
                Let&apos;s Start a{" "}
                <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                  Conversation
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-600 sm:text-base">
                Have questions about certifications, exam preparation, or your
                order? Our support team is always ready to help you.
              </p>

              {/* FORM */}
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {/* NAME */}
                <div className="relative">
                  <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    required
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-sm font-medium text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:ring-4 focus:ring-[#65be08]/10"
                  />
                </div>

                {/* EMAIL */}
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                  <input
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    required
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-sm font-medium text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:ring-4 focus:ring-[#65be08]/10"
                  />
                </div>

                {/* SUBJECT */}
                <div className="relative">
                  <Type className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    name="subject"
                    placeholder="Subject"
                    required
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-sm font-medium text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:ring-4 focus:ring-[#65be08]/10"
                  />
                </div>

                {/* MESSAGE */}
                <div className="relative">
                  <MessageSquare className="absolute left-4 top-4 h-5 w-5 text-slate-400" />

                  <textarea
                    name="message"
                    placeholder="Write your message..."
                    required
                    className="min-h-[150px] w-full resize-none rounded-2xl border border-slate-200 bg-white pl-12 pr-4 pt-4 text-sm font-medium text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:ring-4 focus:ring-[#65be08]/10"
                  />
                </div>

                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                {/* BUTTON */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="group h-14 w-full rounded-2xl border-0 bg-[#65be08] text-sm font-bold text-white shadow-lg shadow-[#65be08]/20 transition-all duration-300 hover:bg-[#65be08] hover:shadow-xl hover:shadow-[#65be08]/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    "Sending..."
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      Send Message

                      <SendHorizontal className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  )}
                </Button>
              </form>
            </div>
          </div>

          {/* RIGHT */}
          <div
            ref={rightRef}
            className="flex flex-col justify-center rounded-[32px] border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur-md sm:p-7 lg:p-9"
          >
            <div className="mb-5 inline-flex w-fit items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />

              <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                Support Center
              </span>
            </div>

            <h2 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 sm:text-[40px] sm:leading-[50px]">
              We&apos;re Always{" "}
              <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                Here to Help
              </span>
            </h2>

            <p className="mt-4 text-sm font-medium leading-7 text-slate-600 sm:text-base">
              Whether you need help with certification preparation, PDF access,
              orders, or technical support — our team is available to assist
              you.
            </p>

            {/* CONTACT INFO */}
            <div className="mt-10 space-y-5">
              {/* ADDRESS */}
              <div className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-all duration-300 hover:border-[#65be08]/40 hover:bg-white hover:shadow-md">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13]">
                  <MapPin className="h-6 w-6" />
                </div>

                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-[1.5px] text-slate-500">
                    Address
                  </h3>

                  <p className="mt-2 text-sm font-medium leading-6 text-slate-700">
                    4201 E STATE HIGHWAY 31
                    <br />
                    CORSICANA, TX 75109
                  </p>
                </div>
              </div>

              {/* EMAIL */}
              <div className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 transition-all duration-300 hover:border-[#65be08]/40 hover:bg-white hover:shadow-md">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#65be08]/10 text-[#229d13]">
                  <Mail className="h-6 w-6" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold uppercase tracking-[1.5px] text-slate-500">
                    Email Support
                  </h3>

                  <a
                    href="mailto:support@examspilot.com"
                    className="mt-2 inline-block break-all text-sm font-semibold text-slate-700 transition-colors duration-300 hover:text-[#65be08]"
                  >
                    support@examspilot.com
                  </a>
                </div>
              </div>
            </div>

            {/* TRUST */}
            <div className="mt-8 rounded-3xl bg-[#65be08]/10 p-5">
              <div className="flex items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-[#229d13] shadow-sm">
                  <ShieldCheck className="h-6 w-6" />
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-950">
                    Trusted Certification Support
                  </h3>

                  <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                    ExamsPilot supports learners worldwide with reliable exam
                    preparation material and responsive customer support.
                  </p>
                </div>
              </div>
            </div>

            {/* SOCIAL MEDIA */}
            <div className="mt-8">
              <p className="mb-4 text-sm font-extrabold uppercase tracking-[1.5px] text-slate-500">
                Follow Us
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow ExamsPilot on ${social.label}`}
                      className="group inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/50 hover:bg-[#65be08] hover:text-white hover:shadow-lg hover:shadow-[#65be08]/20"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#65be08]/10 text-[#229d13] transition-all duration-300 group-hover:bg-white/20 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>

                      <span>{social.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}