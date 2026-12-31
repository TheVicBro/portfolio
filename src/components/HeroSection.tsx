"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { BlueprintRivets, LiquidButton, LiquidGlassPill } from "./LiquidGlass";
import { NAV_ITEMS } from "./Navbar";

type HeroSectionProps = {
  curtainProgress: MotionValue<number>;
  curtainRef: React.RefObject<HTMLDivElement>;
  onOpenMobileMenu: () => void;
  onPortraitLoad?: () => void;
};

export default function HeroSection({
  curtainProgress,
  curtainRef,
  onOpenMobileMenu,
  onPortraitLoad,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const [isInteractive, setIsInteractive] = useState(true);
  const [isEclipsed, setIsEclipsed] = useState(false);

  // Pure compositor-thread transforms (scale + translateY + opacity — zero expensive full-viewport blur!)
  const contentScale = useTransform(curtainProgress, [0, 1], [1, 0.93]);
  const contentOpacity = useTransform(curtainProgress, [0, 0.85, 1], [1, 0.2, 0]);
  const contentY = useTransform(curtainProgress, [0, 1], [0, -28]);
  const portraitInnerY = useTransform(curtainProgress, [0, 1], [0, 28]);

  // Single source of truth for Hero visibility and interactivity — no race with useScroll
  useEffect(() => {
    const syncEclipsed = () => {
      const curtainTop = curtainRef.current?.getBoundingClientRect().top;
      const vh = window.innerHeight || 900;
      const covered =
        typeof curtainTop === "number" ? curtainTop <= 2 : window.scrollY >= vh - 2;
      const interactive =
        typeof curtainTop === "number" ? curtainTop > vh * 0.15 : window.scrollY < vh * 0.85;
      setIsEclipsed((prev) => (prev === covered ? prev : covered));
      setIsInteractive((prev) => (prev === interactive ? prev : interactive));
    };

    syncEclipsed();
    window.addEventListener("scroll", syncEclipsed, { passive: true });
    window.addEventListener("resize", syncEclipsed);
    return () => {
      window.removeEventListener("scroll", syncEclipsed);
      window.removeEventListener("resize", syncEclipsed);
    };
  }, [curtainRef]);

  // Belt-and-suspenders check if portrait image was already cached before hydration (waits for GPU decode)
  useEffect(() => {
    const img = portraitWrapRef.current?.querySelector("img");
    if (img && img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === "function") {
        img.decode().catch(() => undefined).finally(() => onPortraitLoad?.());
      } else {
        onPortraitLoad?.();
      }
    }
  }, [onPortraitLoad]);

  const scrollToSection = (id: string) => {
    window.dispatchEvent(new CustomEvent("vc-nav-jump", { detail: { id } }));
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <section
      id="top"
      aria-hidden={isEclipsed || undefined}
      className="sticky top-0 z-10 h-[100svh] min-h-[640px] bg-canvas text-ink overflow-hidden"
      style={{
        pointerEvents: isInteractive ? "auto" : "none",
        visibility: isEclipsed ? "hidden" : "visible",
        opacity: isEclipsed ? 0 : 1,
      }}
    >
      {/* Crisp DOM architectural grid lines (refracted by WebGL2 Liquid Glass buttons once idle) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(10, 20, 40, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(10, 20, 40, 0.045) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Subtle static atmospheric sky light field (skipped by dom-snapshot so scrolling stays rigid) */}
      <div
        aria-hidden="true"
        data-glass-skip=""
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-[18%] -right-[8%] w-[62vw] h-[62vw] max-w-[780px] max-h-[780px] rounded-full bg-[radial-gradient(circle,rgba(50,145,255,0.12)_0%,rgba(120,185,255,0.05)_45%,transparent_72%)]" />
        <div className="absolute -bottom-[22%] -left-[10%] w-[56vw] h-[56vw] max-w-[720px] max-h-[720px] rounded-full bg-[radial-gradient(circle,rgba(165,190,225,0.2)_0%,rgba(220,225,235,0.08)_50%,transparent_74%)]" />
      </div>
      <div className="grain-overlay absolute inset-0" data-glass-skip="" aria-hidden="true" />

      {/* Architectural blueprint column — 100% crisp & interactive from SSR first paint */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                scale: contentScale,
                opacity: contentOpacity,
                y: contentY,
              }
        }
        className="relative z-10 h-full w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1320px] mx-auto border-x border-black/[0.075] px-5 sm:px-10 md:px-14 flex flex-col justify-between will-change-transform"
      >
        {/* Top editorial header */}
        <header className="relative pt-6 md:pt-7 pb-5 border-b border-black/[0.075] -mx-5 sm:-mx-10 md:-mx-14 px-5 sm:px-10 md:px-14 flex items-center justify-between">
          <BlueprintRivets at={["bl", "br"]} tone="light" />
          <button
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })
            }
            className="font-display text-[15px] font-semibold tracking-[-0.025em] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            {PROFILE.initials}
          </button>

          <nav aria-label="Hero navigation" className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="group relative text-[14px] font-medium text-muted hover:text-ink transition-colors py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
              >
                {item.label}
                <span className="absolute left-0 bottom-0 h-[1.5px] w-0 bg-ink transition-all duration-300 ease-out group-hover:w-full" />
              </button>
            ))}
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[14px] font-medium text-ink hover:text-accent transition-colors"
            >
              Resume
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </nav>

          <LiquidButton
            variant="clear"
            backdrop="#top"
            onClick={onOpenMobileMenu}
            className="md:hidden h-9 px-4 text-[12px]"
            aria-label="Open menu"
          >
            Menu
          </LiquidButton>
        </header>

        {/* Centerpiece editorial spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center my-auto py-4">
          {/* Left monumental typography — full descender clearance, zero clipping */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <h1 className="font-display text-[clamp(2.85rem,7.8vw,7.1rem)] font-bold tracking-[-0.045em] leading-[1.06] text-ink pb-1">
              <span className="block">Victor</span>
              <span className="block -mt-[0.08em]">Chung</span>
            </h1>

            <p className="mt-4 md:mt-5 text-[clamp(1.05rem,2vw,1.5rem)] font-medium tracking-[-0.025em] leading-[1.3] text-muted">
              {PROFILE.currentRole} at{" "}
              <span className="text-ink">{PROFILE.shortCompany}</span>
            </p>

            <p className="mt-3 md:mt-4 text-[14px] md:text-[16px] leading-[1.62] text-muted max-w-[520px]">
              Building multi-brand backend APIs and mobile platforms in Go, Node.js, Swift,
              Kotlin, and TypeScript—serving millions across The Weather Network, MétéoMédia, and
              El Tiempo.
            </p>

            {/* Real WebGL2 Liquid Glass CTA buttons (batched in parallel behind PageLoader; tinted Career compiles a zero-loop shader) */}
            <div className="mt-6 md:mt-8 flex flex-wrap items-center gap-3.5">
              <LiquidButton
                variant="solid"
                eager
                onClick={() => scrollToSection("career")}
                className="h-11 px-6 text-[14px]"
              >
                Career
                <ArrowDown className="w-3.5 h-3.5" />
              </LiquidButton>

              <LiquidButton
                variant="clear"
                eager
                backdrop="#top"
                href={PROFILE.resumeUrl}
                external
                className="h-11 px-6 text-[14px]"
              >
                Resume
                <ArrowUpRight className="w-3.5 h-3.5 text-muted" />
              </LiquidButton>

              <div className="hidden sm:flex items-center gap-4 ml-2 text-[13px] font-medium text-muted">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink transition-colors"
                >
                  GitHub
                </a>
                <span className="text-black/15" aria-hidden="true">
                  /
                </span>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>

          {/* Right sculptural studio portrait with real WebGL2 floating glass caption */}
          <div className="lg:col-span-5 order-1 lg:order-2">
            <div
              id="hero-portrait"
              ref={portraitWrapRef}
              className="relative h-[28svh] sm:h-[34svh] lg:h-[60svh] max-h-[540px] w-full max-w-[310px] sm:max-w-[350px] lg:max-w-[430px] mx-auto lg:ml-auto rounded-[26px] md:rounded-[30px] overflow-hidden bg-stage shadow-studio ring-1 ring-black/[0.09]"
            >
              <motion.div
                style={prefersReducedMotion ? undefined : { y: portraitInnerY }}
                className="relative w-full h-[112%] -top-[6%]"
              >
                <Image
                  src="/victor-hero.jpg"
                  alt="Victor Chung"
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 350px, 430px"
                  onLoad={onPortraitLoad}
                  onError={onPortraitLoad}
                  className="object-cover object-top"
                />
              </motion.div>

              <div className="hidden sm:block absolute bottom-3.5 inset-x-3.5">
                <LiquidGlassPill
                  eager
                  backdrop="#hero-portrait"
                  className="px-4 py-2.5 text-[12px]"
                >
                  <span className="font-medium text-ink">Toronto, ON</span>
                  <span className="font-mono text-[11px] text-ink/75">
                    Go · Swift · Kotlin · TS
                  </span>
                </LiquidGlassPill>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom editorial rail with blueprint rivets */}
        <div className="relative border-t border-black/[0.075] -mx-5 sm:-mx-10 md:-mx-14 px-5 sm:px-10 md:px-14 py-5 md:py-6 flex items-center justify-between text-[11px] sm:text-[12px] font-mono uppercase tracking-[0.16em] text-muted">
          <BlueprintRivets at={["tl", "tr"]} tone="light" />
          <span>{PROFILE.location}</span>
          <span className="hidden sm:inline text-subtle">York University · B.Eng &apos;26</span>
          <button
            type="button"
            onClick={() => scrollToSection("career")}
            className="group inline-flex items-center gap-2.5 text-ink hover:text-accent transition-colors focus:outline-none"
          >
            <span>Scroll</span>
            <span className="relative w-[1px] h-5 bg-black/20 overflow-hidden" aria-hidden="true">
              <span className="absolute top-0 left-0 w-full h-2.5 bg-ink transition-transform duration-300 ease-out group-hover:translate-y-2.5" />
            </span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
