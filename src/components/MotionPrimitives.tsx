"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

export const APPLE_EASE = [0.23, 1, 0.32, 1] as const;

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
};

/**
 * Pure compositor-thread entrance (opacity + translateY only, zero expensive filter: blur).
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 10,
  duration = 0.28,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.25, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "200px 0px 200px 0px" }}
      transition={{ duration, delay: Math.min(delay, 0.12), ease: APPLE_EASE }}
    >
      {children}
    </motion.div>
  );
}

type WipeRevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

export function WipeReveal({ children, className = "", delay = 0 }: WipeRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0.35, scale: 0.99, y: 8 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "200px 0px 200px 0px" }}
      transition={{ duration: 0.32, delay: Math.min(delay, 0.1), ease: APPLE_EASE }}
    >
      {children}
    </motion.div>
  );
}

type MaskedHeadlineProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/**
 * Renders crisp immediately on SSR first paint (zero opacity: 0 / blur lock, zero overflow-hidden
 * descender clipping so letters like "g" always have full vertical clearance).
 */
export function MaskedHeadline({ children, className = "" }: MaskedHeadlineProps) {
  return <span className={`block ${className}`}>{children}</span>;
}

type SpotlightCardProps = {
  children: React.ReactNode;
  className?: string;
};

export function SpotlightCard({ children, className = "" }: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}
