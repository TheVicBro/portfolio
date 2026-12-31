"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Square } from "lucide-react";
import { CASE_STUDIES, CaseStudy, PROFILE } from "@/data/portfolio";
import Navbar from "./Navbar";
import { Reveal, SpotlightCard, WipeReveal } from "./MotionPrimitives";
import { BlueprintRivets, LiquidButton, LiquidSwapText, RollingMetric } from "./LiquidGlass";

type CaseStudyLayoutProps = {
  study: CaseStudy;
};

export default function CaseStudyLayout({ study }: CaseStudyLayoutProps) {
  const [showDemo, setShowDemo] = useState(Boolean(study.animatedImage));
  const nextStudy = CASE_STUDIES[study.nextSlug];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar variant="case-study" />

      <main className="w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1320px] mx-auto border-x border-black/[0.075] px-5 sm:px-10 md:px-14 pt-28 pb-24 md:pt-36 md:pb-32">
        {/* Breadcrumb */}
        <Reveal y={10}>
          <Link
            href="/?section=Portfolio"
            className="group inline-flex items-center gap-2 text-[13px] font-medium text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Back to Selected Work
          </Link>
        </Reveal>

        {/* Editorial Hero */}
        <Reveal delay={0.05} className="mt-8">
          <div className="font-mono text-[12px] uppercase tracking-[0.16em] text-muted">
            {study.index} · {study.company}
          </div>
          <h1 className="mt-3 font-display text-[clamp(2.4rem,5.5vw,4.35rem)] font-bold tracking-[-0.045em] leading-[1.02] text-ink">
            {study.title}
          </h1>
          <p className="mt-5 text-[18px] md:text-[20px] leading-[1.55] text-muted max-w-[720px]">
            {study.summary}
          </p>
        </Reveal>

        {/* 4-column metadata bar with blueprint rivets */}
        <Reveal delay={0.1}>
          <div className="relative mt-10 -mx-5 sm:-mx-10 md:-mx-14 px-5 sm:px-10 md:px-14 py-6 border-y border-black/[0.075] grid grid-cols-2 md:grid-cols-4 gap-6">
            <BlueprintRivets at={["tl", "tr", "bl", "br"]} tone="light" />
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                Role
              </div>
              <div className="mt-1 text-[14px] font-medium text-ink">{study.role}</div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                Timeline
              </div>
              <div className="mt-1 text-[14px] font-medium text-ink font-mono tabular-nums">
                {study.timeline}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                Company
              </div>
              <div className="mt-1 text-[14px] font-medium text-ink">{study.company}</div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                Website
              </div>
              <a
                href={study.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-[14px] font-medium text-accent hover:underline"
              >
                {study.domain}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Reveal>

        {/* Machined Liquid Glass Exhibition Bezel */}
        <WipeReveal delay={0.12} className="mt-12">
          <div className="rounded-[28px] md:rounded-[34px] bg-obsidian p-3 sm:p-5 md:p-6 shadow-studio border border-black/[0.1]">
            <SpotlightCard className="rounded-[20px] md:rounded-[24px] p-1.5 sm:p-2 bg-gradient-to-b from-white/[0.12] to-white/[0.02] border border-white/[0.1]">
              <div className="relative z-10 aspect-[16/10] rounded-[14px] md:rounded-[18px] overflow-hidden bg-[#08090A]">
                <Image
                  src={showDemo && study.animatedImage ? study.animatedImage : study.previewImage}
                  alt={`${study.company} — ${study.title}`}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1200px) 94vw, 1140px"
                  className="object-cover object-top"
                />

                {study.animatedImage && (
                  <div className="absolute bottom-4 left-4 z-20">
                    <LiquidButton
                      variant="dark"
                      onClick={() => setShowDemo((prev) => !prev)}
                      className="px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider"
                    >
                      <LiquidSwapText textKey={showDemo ? "live" : "play"}>
                        {showDemo ? (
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
          </div>
        </WipeReveal>

        {/* Metrics strip */}
        <Reveal delay={0.14} className="mt-10">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {study.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl bg-stage/70 border border-black/[0.06] p-5"
              >
                <div className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
                  <RollingMetric value={metric.value} />
                </div>
                <div className="mt-1.5 text-[13px] text-muted leading-snug">{metric.label}</div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Deep dive + Sidebar */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8 space-y-12">
            <Reveal>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.025em] text-ink">
                Overview
              </h2>
              <p className="mt-3.5 text-[16px] leading-[1.75] text-[#3A3A3C]">{study.overview}</p>
            </Reveal>

            <Reveal>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.025em] text-ink">
                Architecture &amp; Deliverables
              </h2>
              <ul className="mt-4 divide-y divide-black/[0.07] border-y border-black/[0.07]">
                {study.highlights.map((item) => (
                  <li
                    key={item}
                    className="py-4 text-[15px] leading-[1.68] text-[#3A3A3C] flex items-start gap-3.5"
                  >
                    <span
                      className="mt-2.5 w-1.5 h-[1.5px] bg-ink/40 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.025em] text-ink">
                Challenge &amp; Solution
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-stage/70 border border-black/[0.06] p-6">
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-2.5">
                    Challenge
                  </div>
                  <p className="text-[15px] leading-[1.68] text-[#3A3A3C]">{study.challenge}</p>
                </div>
                <div className="rounded-2xl bg-white border border-black/[0.07] p-6">
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent mb-2.5">
                    Solution
                  </div>
                  <p className="text-[15px] leading-[1.68] text-[#3A3A3C]">{study.solution}</p>
                </div>
              </div>
            </Reveal>

            <Reveal>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.025em] text-ink">
                Key Takeaways
              </h2>
              <ul className="mt-4 space-y-2.5 text-[15px] leading-[1.7] text-[#3A3A3C]">
                {study.learnings.map((learning) => (
                  <li key={learning} className="flex items-start gap-3.5">
                    <span
                      className="mt-2.5 w-1.5 h-[1.5px] bg-ink/40 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{learning}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal>
              <h2 className="font-display text-[22px] font-semibold tracking-[-0.025em] text-ink">
                Next Steps
              </h2>
              <p className="mt-3 text-[15px] leading-[1.75] text-muted">
                {study.futureDirection}
              </p>
            </Reveal>
          </div>

          {/* Sticky Sidebar (immediately visible without reveal delay) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-[24px] bg-white border border-black/[0.07] p-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                Tech Stack
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {study.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-stage border border-black/[0.05] px-3 py-1 font-mono text-[11px] text-[#3A3A3C]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-black/[0.07] flex flex-col gap-3">
                <LiquidButton
                  variant="accent"
                  href={study.liveUrl}
                  external
                  className="w-full h-11 px-5 text-[14px]"
                >
                  Visit Live Website
                  <ArrowUpRight className="w-4 h-4" />
                </LiquidButton>

                <LiquidButton
                  variant="clear"
                  href="/?section=Contact"
                  className="w-full h-11 px-5 text-[14px]"
                >
                  Get in Touch
                </LiquidButton>
              </div>
            </div>
          </aside>
        </div>

        {/* Next Case Study Banner */}
        <Reveal className="mt-20 pt-12 border-t border-black/[0.08]">
          <Link
            href={`/${nextStudy.slug}`}
            className="group block rounded-[28px] bg-obsidian text-[#F5F5F7] p-8 md:p-10 border border-white/[0.1] hover:border-white/[0.22] transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <div className="font-mono text-[12px] uppercase tracking-[0.14em] text-white/45">
                  Next · {nextStudy.index}
                </div>
                <div className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-[-0.03em] text-white">
                  {nextStudy.company} — {nextStudy.title}
                </div>
                <p className="mt-2 text-[15px] text-white/60 max-w-[540px]">
                  {nextStudy.subtitle}
                </p>
              </div>

              <span className="inline-flex items-center gap-2 rounded-full bg-white text-obsidian px-5 py-2.5 text-[13px] font-medium shrink-0 self-start sm:self-center transition-transform duration-200 group-hover:translate-x-1">
                Explore
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </Reveal>
      </main>

      <footer className="border-t border-black/[0.075]">
        <div className="relative w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1320px] mx-auto border-x border-black/[0.075] px-5 sm:px-10 md:px-14 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-subtle">
          <BlueprintRivets at={["tl", "tr"]} tone="light" />
          <span>© {new Date().getFullYear()} {PROFILE.name}</span>
          <Link href="/" className="hover:text-ink transition-colors">
            Return to Home
          </Link>
        </div>
      </footer>
    </div>
  );
}
