"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { Laptop, RefreshCw, ShieldCheck, Smile } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const items = [
  {
    icon: Laptop,
    title: "5000+",
    subtitle: "Courses",
  },
  {
    icon: RefreshCw,
    title: "90 Days",
    subtitle: "Free Updates",
  },
  {
    icon: ShieldCheck,
    title: "99%",
    subtitle: "Success Rate",
  },
  {
    icon: Smile,
    title: "24/7",
    subtitle: "Support",
  },
];

export default function FeatureStrip() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      const cards =
        gridRef.current?.querySelectorAll<HTMLElement>(".feature-item");

      if (!cards?.length) return;

      gsap.fromTo(
        cards,
        {
          opacity: 0,
          y: 45,
          scale: 0.92,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: "back.out(1.4)",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleMouseEnter = (event: MouseEvent<HTMLDivElement>) => {
    const card = event.currentTarget;
    const icon = card.querySelector<HTMLElement>(".feature-icon");
    const svg = card.querySelector<SVGElement>(".feature-svg");
    const text = card.querySelector<HTMLElement>(".feature-text");

    gsap.to(card, {
      y: -5,
      scale: 1.025,
      backgroundColor: "rgba(255,255,255,0.12)",
      duration: 0.3,
      ease: "power3.out",
      overwrite: "auto",
    });

    if (icon) {
      gsap.to(icon, {
        scale: 1.12,
        rotate: 6,
        duration: 0.35,
        ease: "back.out(1.8)",
        overwrite: "auto",
      });
    }

    if (svg) {
      gsap.to(svg, {
        scale: 1.08,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    if (text) {
      gsap.to(text, {
        y: -2,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const handleMouseLeave = (event: MouseEvent<HTMLDivElement>) => {
    const card = event.currentTarget;
    const icon = card.querySelector<HTMLElement>(".feature-icon");
    const svg = card.querySelector<SVGElement>(".feature-svg");
    const text = card.querySelector<HTMLElement>(".feature-text");

    gsap.to(card, {
      y: 0,
      scale: 1,
      backgroundColor: "rgba(255,255,255,0)",
      duration: 0.35,
      ease: "power3.out",
      overwrite: "auto",
    });

    if (icon) {
      gsap.to(icon, {
        scale: 1,
        rotate: 0,
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    if (svg) {
      gsap.to(svg, {
        scale: 1,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    if (text) {
      gsap.to(text, {
        y: 0,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    gsap.to(event.currentTarget, {
      scale: 0.95,
      duration: 0.12,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const runClickAnimation = (card: HTMLDivElement) => {
    const icon = card.querySelector<HTMLElement>(".feature-icon");

    gsap
      .timeline()
      .to(card, {
        scale: 1.04,
        duration: 0.15,
        ease: "back.out(2)",
      })
      .to(card, {
        scale: 1,
        duration: 0.25,
        ease: "power3.out",
      });

    if (icon) {
      gsap.fromTo(
        icon,
        {
          rotate: -12,
          scale: 0.9,
        },
        {
          rotate: 360,
          scale: 1,
          duration: 0.6,
          ease: "back.out(1.5)",
        }
      );
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    runClickAnimation(event.currentTarget);
  };

  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    gsap.to(event.currentTarget, {
      scale: 1,
      y: 0,
      duration: 0.25,
      ease: "power3.out",
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      runClickAnimation(event.currentTarget);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#65be08]"
    >
      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-[#229d13]/30 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        <div
          ref={gridRef}
          className="grid grid-cols-2 lg:grid-cols-4"
        >
          {items.map((item, index) => {
            const Icon = item.icon;

            const dividerClasses = [
              // Mobile and tablet: first two items ke neeche line
              index < 2
                ? "border-b border-white/20 lg:border-b-0"
                : "",

              // Mobile and tablet: left column ke baad vertical line
              index % 2 === 0
                ? "border-r border-white/20"
                : "",

              // Desktop: first three items ke baad vertical line
              index < 3
                ? "lg:border-r lg:border-white/20"
                : "",

              // Desktop par second item ki mobile border remove
              index === 1 ? "lg:border-r" : "",
            ].join(" ");

            return (
              <div
                key={item.title}
                role="button"
                tabIndex={0}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
                onKeyDown={handleKeyDown}
                className={`feature-item group relative flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-3 px-3 py-7 text-center outline-none transition-colors focus-visible:bg-white/10 sm:min-h-[200px] sm:px-5 sm:py-8 lg:min-h-[155px] lg:flex-row lg:gap-4 lg:px-5 lg:py-8 lg:text-left xl:gap-5 xl:px-7 ${dividerClasses}`}
              >
                <div className="feature-icon relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/15 shadow-lg backdrop-blur-sm sm:h-16 sm:w-16 lg:h-14 lg:w-14 xl:h-16 xl:w-16">
                  <Icon className="feature-svg h-7 w-7 text-white sm:h-8 sm:w-8 lg:h-7 lg:w-7 xl:h-8 xl:w-8" />
                </div>

                <div className="feature-text relative z-10 min-w-0">
                  <h3 className="text-lg font-bold leading-tight text-white sm:text-xl lg:text-lg xl:text-xl">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-sm font-semibold leading-5 text-white/90 sm:text-base lg:text-sm xl:text-base">
                    {item.subtitle}
                  </p>
                </div>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/0 to-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}