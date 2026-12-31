"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PROFILE, SKILL_GROUPS } from "@/data/portfolio";
import { Reveal, WipeReveal } from "./MotionPrimitives";
import { BlueprintRivets, LiquidButton } from "./LiquidGlass";

export default function AboutSection() {
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: imageWrapRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <section
      id="about"
      className="relative z-20 -mt-8 rounded-t-[32px] md:rounded-t-[52px] bg-canvas text-ink shadow-[0_-32px_80px_rgba(0,0,0,0.35)]"
    >
      <div className="relative w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1320px] mx-auto border-x border-black/[0.075] px-5 sm:px-10 md:px-14 pt-20 pb-28 md:pt-32 md:pb-40">
        <Reveal>
          <div className="relative -mx-5 sm:-mx-10 md:-mx-14 px-5 sm:px-10 md:px-14 pb-10 md:pb-12 border-b border-black/[0.075]">
            <BlueprintRivets at={["bl", "br"]} tone="light" />
            <h2 className="font-display text-[clamp(2.8rem,7vw,5.6rem)] font-bold tracking-[-0.045em] leading-[0.95] text-ink">
              About
            </h2>
          </div>
        </Reveal>

        <div className="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left monochrome gallery portrait with WipeReveal + parallax */}
          <div className="lg:col-span-5">
            <WipeReveal>
              <div
                ref={imageWrapRef}
                className="relative aspect-[4/5] max-w-[400px] lg:max-w-none mx-auto rounded-[28px] overflow-hidden bg-stage shadow-studio ring-1 ring-black/[0.08]"
              >
                <motion.div
                  style={prefersReducedMotion ? undefined : { y: imageY }}
                  className="relative w-full h-[110%] -top-[5%]"
                >
                  <Image
                    src="/about-opt.jpg"
                    alt="Victor Chung"
                    fill
                    unoptimized
                    loading="eager"
                    sizes="(max-width: 1024px) 90vw, 480px"
                    className="object-cover object-top"
                  />
                </motion.div>
              </div>
            </WipeReveal>
          </div>

          {/* Right editorial narrative + credentials + compact spec rows */}
          <div className="lg:col-span-7">
            <Reveal>
              <p className="font-display text-2xl sm:text-3xl md:text-[34px] font-semibold tracking-[-0.03em] leading-[1.18] text-ink">
                Full-stack and mobile engineer building multi-brand platforms and backend systems
                at scale.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-6 space-y-4 text-[16px] md:text-[17px] leading-[1.72] text-muted">
                <p>
                  I&apos;m a Software Engineer at{" "}
                  <span className="text-ink font-medium">The Weather Network (Pelmorex)</span>,
                  building Go and Node.js backend services, dynamic application layouts, and
                  personalization infrastructure powering{" "}
                  <span className="text-ink font-medium">The Weather Network</span>,{" "}
                  <span className="text-ink font-medium">MétéoMédia</span>, and{" "}
                  <span className="text-ink font-medium">El Tiempo</span> across AWS, GCP,
                  Kubernetes, and React Native.
                </p>
                <p>
                  Across previous roles, I built Swift, Kotlin, and Go tenant architectures at{" "}
                  <span className="text-ink font-medium">League</span>, co-built multi-LLM routing
                  infrastructure as Founding Engineer at{" "}
                  <span className="text-ink font-medium">Rout3</span>, modernized consumer finance
                  interfaces for 50,000+ users at{" "}
                  <span className="text-ink font-medium">goeasy</span>, and automated cloud
                  workflows at the{" "}
                  <span className="text-ink font-medium">Ontario Ministry of Health</span>.
                </p>
              </div>
            </Reveal>

            {/* Dual hairline credentials */}
            <Reveal delay={0.12}>
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-black/[0.08]">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                    Current Role
                  </div>
                  <div className="mt-1.5 text-[15px] font-semibold text-ink">
                    {PROFILE.currentRole}
                  </div>
                  <div className="mt-0.5 text-[13px] text-muted">{PROFILE.currentCompany}</div>
                </div>
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                    Education
                  </div>
                  <div className="mt-1.5 text-[15px] font-semibold text-ink">
                    {PROFILE.education.school}
                  </div>
                  <div className="mt-0.5 text-[13px] text-muted">
                    {PROFILE.education.degree} · {PROFILE.education.graduation}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Compact horizontal Technical Stack spec rows */}
            <Reveal delay={0.16}>
              <div className="mt-10">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
                  Technical Stack
                </div>
                <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
                  {SKILL_GROUPS.map((group) => (
                    <div
                      key={group.category}
                      className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                    >
                      <div className="sm:col-span-3 text-[13px] font-semibold text-ink">
                        {group.category}
                      </div>
                      <div className="sm:col-span-9 text-[14px] leading-relaxed text-muted">
                        {group.items.join(" · ")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-8">
                <LiquidButton
                  variant="solid"
                  backdrop="#about"
                  href={PROFILE.resumeUrl}
                  external
                  className="h-11 px-6 text-[14px]"
                >
                  View Resume
                  <ArrowUpRight className="w-4 h-4" />
                </LiquidButton>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
