"use client";

import React, { forwardRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Layers, Minimize2 } from "lucide-react";
import { EXPERIENCES, ExperienceItem } from "@/data/portfolio";
import { APPLE_EASE } from "./MotionPrimitives";
import { BlueprintRivets, LiquidButton, LiquidSwapText } from "./LiquidGlass";

type PartingTileProps = {
  exp: ExperienceItem;
  isOpen: boolean;
  isFirst: boolean;
  isLast: boolean;
  prevOpen: boolean;
  nextOpen: boolean;
  onToggle: () => void;
};

/**
 * Parting Liquid Glass Tile (inspired by GlassAccordion variant="tiles"):
 * - Flush 1px seams at rest, parting open with spring physics + rounded corners + Fresnel rim
 * - Supports multi-stage connected role progression (e.g., League Intern -> Part-time return)
 */
function PartingCareerTile({
  exp,
  isOpen,
  isFirst,
  isLast,
  prevOpen,
  nextOpen,
  onToggle,
}: PartingTileProps) {
  const prefersReducedMotion = useReducedMotion();

  const roundTop = isOpen || isFirst || prevOpen;
  const roundBottom = isOpen || isLast || nextOpen;

  const radiusClass = `${roundTop ? "rounded-t-[24px]" : "rounded-t-none"} ${
    roundBottom ? "rounded-b-[24px]" : "rounded-b-none"
  }`;

  const spacingClass = `${isOpen && !isFirst ? "mt-3.5" : ""} ${
    isOpen && !isLast ? "mb-3.5" : ""
  }`;

  const hasMultiRoles = Boolean(exp.roles && exp.roles.length > 1);

  return (
    <motion.article
      layout={prefersReducedMotion ? false : "position"}
      transition={{ type: "spring", stiffness: 360, damping: 30, mass: 0.9 }}
      className={`relative overflow-hidden transition-[background-color,border-color,box-shadow,border-radius,margin] duration-300 ${radiusClass} ${spacingClass} ${
        isOpen
          ? "bg-white/[0.055] border border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_20px_50px_-20px_rgba(0,0,0,0.75)]"
          : "bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.07] -mt-px first:mt-0"
      }`}
    >
      {/* Interactive header row */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full text-left px-5 sm:px-7 md:px-8 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-dark"
      >
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          {/* Seamless studio logo plaque */}
          <div
            className={`relative h-12 w-28 sm:h-14 sm:w-36 rounded-xl shrink-0 overflow-hidden flex items-center justify-center transition-transform duration-300 ${
              exp.logoSurface === "dark-indigo" ? "bg-[#24135F]" : "bg-white px-3.5 py-2.5"
            }`}
          >
            {exp.logoSurface === "dark-indigo" ? (
              <Image
                src={exp.logo}
                alt={`${exp.company} logo`}
                fill
                unoptimized
                sizes="144px"
                className="object-cover"
              />
            ) : (
              <div className="relative w-full h-full">
                <Image
                  src={exp.logo}
                  alt={`${exp.company} logo`}
                  fill
                  unoptimized
                  sizes="144px"
                  className="object-contain"
                />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h3 className="font-display text-lg sm:text-xl md:text-[22px] font-semibold tracking-[-0.025em] text-white truncate">
                {exp.company}
              </h3>
              {exp.isCurrent && (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-dark border border-accent-dark/35 bg-accent-dark/10 rounded-full px-2.5 py-0.5">
                  Current
                </span>
              )}
              {hasMultiRoles && (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/75 border border-white/[0.16] bg-white/[0.06] rounded-full px-2.5 py-0.5">
                  {exp.roles!.length} Roles
                </span>
              )}
            </div>
            <p className="text-[14px] sm:text-[15px] text-white/60 mt-0.5 truncate">{exp.role}</p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 shrink-0 pl-0 sm:pl-4">
          <div className="sm:text-right">
            <div className="font-mono text-[12px] sm:text-[13px] tabular-nums text-white/80">
              {exp.period}
            </div>
            <div className="font-mono text-[11px] text-white/40 mt-0.5">{exp.location}</div>
          </div>

          <span
            aria-hidden="true"
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 ${
              isOpen
                ? "border-white/25 bg-white/10 text-white rotate-180"
                : "border-white/[0.1] bg-white/[0.03] text-white/60"
            }`}
          >
            <ChevronDown className="w-4 h-4" />
          </span>
        </div>
      </button>

      {/* Expandable blur-dissolve details */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={
              prefersReducedMotion
                ? { opacity: 0, height: 0 }
                : { opacity: 0, height: 0, filter: "blur(6px)" }
            }
            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
            exit={
              prefersReducedMotion
                ? { opacity: 0, height: 0 }
                : { opacity: 0, height: 0, filter: "blur(4px)" }
            }
            transition={{
              height: { type: "spring", stiffness: 320, damping: 30 },
              opacity: { duration: 0.25, ease: APPLE_EASE },
              filter: { duration: 0.3, ease: APPLE_EASE },
            }}
            className="overflow-hidden"
          >
            <div className="px-5 sm:px-7 md:px-8 pb-7 pt-2 border-t border-white/[0.07]">
              {/* Architectural inline highlights */}
              {exp.highlights && exp.highlights.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-white/90">
                  {exp.highlights.map((stat, i) => (
                    <React.Fragment key={stat}>
                      {i > 0 && (
                        <span className="text-white/25" aria-hidden="true">
                          ·
                        </span>
                      )}
                      <span>{stat}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Connected two-stage vertical progression track for multi-role companies (League) */}
              {hasMultiRoles ? (
                <div className="mt-6 pl-5 sm:pl-6 border-l border-white/[0.14] space-y-8">
                  {exp.roles!.map((stage, stageIdx) => (
                    <div key={stage.title} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[25px] sm:-left-[29px] top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-[#131418] ${
                          stageIdx === 0 ? "bg-accent-dark" : "bg-white/40"
                        }`}
                      />
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <h4 className="font-display text-[16px] sm:text-[17px] font-semibold tracking-[-0.02em] text-white">
                          {stage.title}
                        </h4>
                        <span className="font-mono text-[12px] tabular-nums text-white/55">
                          {stage.period}
                        </span>
                      </div>

                      <ul className="mt-3 space-y-2.5 text-[15px] leading-[1.7] text-[#C2C2CA]">
                        {stage.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-3.5">
                            <span
                              className="mt-2.5 w-1.5 h-[1.5px] bg-white/40 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {stage.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-0.5 font-mono text-[11px] text-white/65"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {/* Single-role bullets */}
                  <ul className="mt-5 space-y-3 text-[15px] leading-[1.72] text-[#C2C2CA]">
                    {exp.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3.5">
                        <span
                          className="mt-2.5 w-1.5 h-[1.5px] bg-white/40 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Stack + optional Case Study link */}
                  <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-1.5">
                      {exp.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-white/65"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {exp.caseStudyHref && (
                      <LiquidButton
                        variant="dark"
                        backdrop="#career"
                        href={exp.caseStudyHref}
                        className="h-9 px-4 text-[13px]"
                      >
                        Read Case Study
                        <ArrowRight className="w-3.5 h-3.5" />
                      </LiquidButton>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

const CareerSection = forwardRef<HTMLElement>(function CareerSection(_, ref) {
  const [openIds, setOpenIds] = useState<string[]>([EXPERIENCES[0].id]);

  const allExpanded = openIds.length === EXPERIENCES.length;

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenIds([EXPERIENCES[0].id]);
    } else {
      setOpenIds(EXPERIENCES.map((e) => e.id));
    }
  };

  return (
    <section
      id="career"
      ref={ref}
      className="relative rounded-t-[32px] md:rounded-t-[52px] bg-obsidian text-[#F5F5F7] border-t border-white/[0.12] shadow-curtain"
    >
      <div className="relative w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1320px] mx-auto border-x border-white/[0.08] px-5 sm:px-10 md:px-14 pt-20 pb-24 md:pt-32 md:pb-32">
        {/* Immediately crisp header as the dark curtain rises over the Hero */}
        <div className="relative -mx-5 sm:-mx-10 md:-mx-14 px-5 sm:px-10 md:px-14 pb-10 md:pb-12 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <BlueprintRivets at={["bl", "br"]} tone="dark" />
          <div>
            <h2 className="font-display text-[clamp(2.8rem,7vw,5.6rem)] font-bold tracking-[-0.045em] leading-[0.95] text-white">
              Career
            </h2>
            <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.16em] text-white/45">
              2021 — Present · Select any role to expand
            </p>
          </div>

          <LiquidButton
            variant="dark"
            backdrop="#career"
            onClick={toggleAll}
            className="h-9 px-4 text-[12px] font-mono self-start sm:self-end"
          >
            <LiquidSwapText textKey={allExpanded ? "focus" : "expand"}>
              {allExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  Focus View
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5" />
                  Expand All
                </>
              )}
            </LiquidSwapText>
          </LiquidButton>
        </div>

        {/* Parting Liquid Glass Accordion Block */}
        <div className="mt-10 md:mt-12">
          {EXPERIENCES.map((exp, idx) => {
            const isOpen = openIds.includes(exp.id);
            const prevOpen = idx > 0 && openIds.includes(EXPERIENCES[idx - 1].id);
            const nextOpen =
              idx < EXPERIENCES.length - 1 && openIds.includes(EXPERIENCES[idx + 1].id);

            return (
              <PartingCareerTile
                key={exp.id}
                exp={exp}
                isOpen={isOpen}
                isFirst={idx === 0}
                isLast={idx === EXPERIENCES.length - 1}
                prevOpen={prevOpen}
                nextOpen={nextOpen}
                onToggle={() => toggleItem(exp.id)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
});

export default CareerSection;
