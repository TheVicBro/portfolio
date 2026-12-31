"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Play, Square } from "lucide-react";
import { CASE_STUDY_LIST, CaseStudy } from "@/data/portfolio";
import { Reveal, SpotlightCard, WipeReveal } from "./MotionPrimitives";
import { BlueprintRivets, LiquidButton, LiquidSwapText, RollingMetric } from "./LiquidGlass";

function ExhibitionSpread({ study, index }: { study: CaseStudy; index: number }) {
  const prefersReducedMotion = useReducedMotion();
  const [hoverPlay, setHoverPlay] = useState(false);
  const [pinnedPlay, setPinnedPlay] = useState(false);

  const hasAnimation = Boolean(study.animatedImage);
  const isPlayingDemo = hasAnimation && (pinnedPlay || (!prefersReducedMotion && hoverPlay));

  return (
    <Reveal delay={index * 0.05}>
      <article className="group border-t border-white/[0.08] py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left sculptural index & story */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="font-display text-6xl md:text-8xl font-semibold tracking-[-0.06em] leading-none tabular-nums text-white/[0.14] group-hover:text-accent-dark transition-colors duration-500 select-none">
              {study.index}
            </div>

            <div className="mt-6 font-mono text-[12px] uppercase tracking-[0.16em] text-white/45">
              {study.company}
            </div>

            <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-[1.12] text-white">
              <Link
                href={`/${study.slug}`}
                className="hover:text-white/85 transition-colors focus:outline-none focus-visible:underline"
              >
                {study.title}
              </Link>
            </h3>

            <p className="mt-4 text-[15px] leading-[1.68] text-[#A1A1AA]">{study.summary}</p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 pt-5 border-t border-white/[0.08]">
              {study.metrics.slice(0, 2).map((metric) => (
                <div key={metric.label}>
                  <div className="text-lg font-semibold tracking-[-0.02em] tabular-nums text-white">
                    <RollingMetric value={metric.value} />
                  </div>
                  <div className="text-[12px] text-white/45 mt-0.5">{metric.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {study.techStack.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-white/60"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <LiquidButton
              variant="dark"
              backdrop="#portfolio"
              href={`/${study.slug}`}
              className="h-10 px-5 text-[13px]"
            >
              Read Case Study
              <ArrowRight className="w-3.5 h-3.5" />
            </LiquidButton>

            <a
              href={study.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-white/60 hover:text-white transition-colors"
            >
              {study.domain}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right machined Liquid Glass exhibition bezel */}
        <div
          className="lg:col-span-8"
          onMouseEnter={() => setHoverPlay(true)}
          onMouseLeave={() => setHoverPlay(false)}
        >
          <WipeReveal>
            <SpotlightCard className="rounded-[24px] md:rounded-[28px] p-2 sm:p-3 bg-gradient-to-b from-white/[0.13] to-white/[0.02] border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_32px_90px_-24px_rgba(0,0,0,0.85)]">
              <div className="relative z-10 aspect-[16/10] rounded-[16px] md:rounded-[20px] overflow-hidden bg-[#08090A]">
                <Link
                  href={`/${study.slug}`}
                  aria-label={`View ${study.company} case study`}
                  className="block relative w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark"
                >
                  <Image
                    src={
                      isPlayingDemo && study.animatedImage
                        ? study.animatedImage
                        : study.previewImage
                    }
                    alt={`${study.company} — ${study.title}`}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 94vw, 780px"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                  {/* Floating Liquid Glass hover affordance */}
                  <span className="pointer-events-none hidden sm:inline-flex items-center gap-1.5 absolute bottom-4 right-4 rounded-full liquid-glass-dark px-4 py-2 text-[12px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    View Case Study
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>

                {hasAnimation && (
                  <div className="absolute bottom-4 left-4 z-20">
                    <LiquidButton
                      variant="dark"
                      backdrop="#portfolio"
                      onClick={() => setPinnedPlay((prev) => !prev)}
                      aria-pressed={pinnedPlay}
                      className="px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider"
                    >
                      <LiquidSwapText textKey={isPlayingDemo ? "live" : "play"}>
                        {isPlayingDemo ? (
                          <>
                            <Square className="w-2.5 h-2.5 fill-current text-accent-dark" />
                            <span className="text-accent-dark">Live Demo</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>Play Demo</span>
                          </>
                        )}
                      </LiquidSwapText>
                    </LiquidButton>
                  </div>
                )}
              </div>
            </SpotlightCard>
          </WipeReveal>
        </div>
      </article>
    </Reveal>
  );
}

export default function PortfolioSection() {
  return (
    <section
      id="portfolio"
      className="relative z-20 bg-graphite text-[#F5F5F7] border-t border-white/[0.08]"
    >
      <div className="relative w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1320px] mx-auto border-x border-white/[0.08] px-5 sm:px-10 md:px-14 pt-20 pb-28 md:pt-32 md:pb-40">
        <BlueprintRivets at={["tl", "tr"]} tone="dark" />
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 md:pb-14">
            <h2 className="font-display text-[clamp(2.8rem,7vw,5.6rem)] font-bold tracking-[-0.045em] leading-[0.95] text-white">
              Selected Work
            </h2>
            <div className="font-mono text-[12px] uppercase tracking-[0.16em] text-white/45 md:pb-2">
              03 Case Studies
            </div>
          </div>
        </Reveal>

        <div>
          {CASE_STUDY_LIST.map((study, idx) => (
            <ExhibitionSpread key={study.slug} study={study} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
