"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/exams", label: "Exams" },
  { href: "/blog", label: "Blog" },
  { href: "/about-us", label: "About Us" },
  { href: "/guarantee", label: "Guarantee" },
  { href: "/contactus", label: "Contact Us" },
  { href: "/faqs", label: "FAQ's" },
  { href: "/login", label: "Login / Register" },
];

const socialLinks = [
  {
    href: "https://www.instagram.com/examspilot_/",
    label: "Instagram",
    icon: Instagram,
  },
  {
    href: "https://www.facebook.com/profile.php?id=61591571468940",
    label: "Facebook",
    icon: Facebook,
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  const footerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footer-animate",
        {
          y: 28,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: contentRef.current,
            start: "top 90%",
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative w-full overflow-hidden border-t border-slate-200 bg-slate-50"
    >
      {/* Same navbar alignment */}
      <div
        ref={contentRef}
        className="relative mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:px-8 lg:grid-cols-[1.2fr_0.9fr_1.1fr] lg:gap-10 lg:px-10 lg:py-14 xl:px-14"
      >
        {/* Brand */}
        <div className="footer-animate">
          <Link prefetch href="/" className="inline-flex items-center">
            <img
              src="/ExamsPilot_logo_transparent_cropped.png"
              alt="ExamsPilot"
              className="h-auto w-40 sm:w-44"
            />
          </Link>

          <p className="mt-5 max-w-md text-sm font-medium leading-7 text-slate-600 sm:text-base">
            Never miss an update on upcoming certifications. ExamsPilot monitors
            exam updates to keep study materials aligned with the latest
            certification standards.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#65be08]/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[1.5px] text-[#229d13] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#65be08]" />
            Updated Certification Material
          </div>

          {/* Social Media Links */}
          <div className="mt-4">

            <div className="mt-2 flex flex-wrap items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow ExamsPilot on ${social.label}`}
                    className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#65be08]/40 hover:bg-[#65be08] hover:text-white hover:shadow-md"
                  >
                    <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                    <span>{social.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="footer-animate">
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-slate-950 sm:text-2xl">
            Quick Links
          </h2>

          <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-3 text-sm font-semibold sm:text-[15px]">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group inline-flex items-center gap-2 text-slate-600 transition-colors duration-300 hover:text-[#229d13]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#65be08] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Contacts */}
        <div className="footer-animate">
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-slate-950 sm:text-2xl">
            Contact
          </h2>

          <p className="mt-12 text-base font-extrabold leading-6 text-slate-900">
            Got Questions? We’re Just a Message Away.
          </p>

          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-md">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#65be08]/10 text-[#229d13]">
                <MapPin className="h-5 w-5" />
              </div>

              <div>
                <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-slate-400">
                  Address
                </p>

                <p className="mt-1 text-sm font-medium leading-6 text-slate-700">
                  7901 E STATE HIGHWAY 78
                  <br />
                  RICHARDSON, TX 75082
                </p>
              </div>
            </div>

            <Link
              prefetch
              href="/contactus"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#65be08] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#229d13] hover:shadow-md"
            >
              <MessageCircle className="h-4 w-4" />
              Contact Support
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative border-t border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-3 px-4 py-5 text-center text-sm font-medium text-slate-600 sm:px-6 md:px-8 lg:flex-row lg:px-10 xl:px-14">
          <p>
            Copyright {year}{" "}
            <span className="font-extrabold text-slate-950">
              EXAMS <span className="text-[#65be08]">PILOT</span>
            </span>
            . All Rights Reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
            <Link
              prefetch
              href="/privacy-policy"
              className="text-slate-500 transition-colors duration-300 hover:text-[#229d13]"
            >
              Privacy Policy
            </Link>

            <Link
              prefetch
              href="/terms"
              className="text-slate-500 transition-colors duration-300 hover:text-[#229d13]"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>

      {/* Back to Top */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        className="fixed bottom-5 left-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#65be08]/40 bg-white text-[#229d13] shadow-lg shadow-slate-900/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#65be08] hover:text-white sm:bottom-6 sm:left-6 sm:h-12 sm:w-12"
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </footer>
  );
}