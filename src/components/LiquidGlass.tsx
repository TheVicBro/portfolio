"use client";

import React, { useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import type { GlassMaterial, GlassOptics } from "./liquid-glass/glass-layer";
import type { GlassSurface } from "./liquid-glass/glass-surface";
import { DeferredGlassLayer } from "./liquid-glass/DeferredGlassLayer";

const DynamicGlassCounter = dynamic(
  () => import("./liquid-glass/glass-counter").then((mod) => mod.GlassCounter),
  { ssr: false }
);

export const LIQUID_EASE = [0.23, 1, 0.32, 1] as const;

type LiquidButtonVariant = "clear" | "dark" | "solid" | "accent";

type LiquidButtonProps = {
  children: ReactNode;
  variant?: LiquidButtonVariant;
  surface?: GlassSurface;
  className?: string;
  href?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  pull?: boolean;
  tint?: number;
  optics?: GlassOptics;
  backdrop?: string;
  mirror?: boolean;
  eager?: boolean;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
};

/**
 * Real WebGL2 Liquid Glass Button powered by `DeferredGlassLayer`:
 * - Instant first-paint CSS frosted glass fallback (zero blocking JS)
 * - Seamlessly upgrades to real WebGL2 optical refraction, Fresnel rim, specular cursor light,
 *   and viscous gel-pull stretch once the page is idle after first paint.
 */
export function LiquidButton({
  children,
  variant = "clear",
  surface,
  className = "",
  href,
  external = false,
  onClick,
  type = "button",
  disabled = false,
  pull = true,
  tint,
  optics,
  backdrop,
  mirror = false,
  eager = false,
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
}: LiquidButtonProps) {
  const material: GlassMaterial =
    variant === "solid" || variant === "accent" ? "tinted" : "clear";

  const resolvedSurface: GlassSurface =
    surface ?? (tint === undefined && !optics ? "hybrid" : "liquid");

  const fallbackClass =
    variant === "solid"
      ? "bg-[#141519] text-white"
      : variant === "accent"
      ? "bg-[#0071E3] text-white"
      : variant === "dark"
      ? "border border-white/15 bg-white/10 text-white backdrop-blur-md"
      : "border border-black/10 bg-white/75 text-ink backdrop-blur-md shadow-sm";

  const baseClass = `relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${fallbackClass} ${className}`;

  const inner = (
    <>
      <DeferredGlassLayer
        material={material}
        surface={resolvedSurface}
        darkSurface="frosted"
        tint={tint}
        pull={pull}
        optics={optics}
        backdrop={backdrop}
        mirror={mirror}
        repaintOnScroll={false}
        eager={eager}
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2 leading-none">
        {children}
      </span>
    </>
  );

  if (href) {
    if (external) {
      return (
        <a
          data-glass-host=""
          data-glass-tempo="quick"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          aria-label={ariaLabel}
          className={baseClass}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link
        data-glass-host=""
        data-glass-tempo="quick"
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        className={baseClass}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      data-glass-host=""
      data-glass-tempo="quick"
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      className={baseClass}
    >
      {inner}
    </button>
  );
}

/**
 * Floating real WebGL2 Liquid Glass surface pill (e.g. over the Hero portrait).
 * Renders crisp CSS frosted glass immediately, then upgrades to WebGL2 refraction.
 */
export function LiquidGlassPill({
  children,
  className = "",
  backdrop,
  mirror = false,
  eager = false,
}: {
  children: ReactNode;
  className?: string;
  backdrop?: string;
  mirror?: boolean;
  eager?: boolean;
}) {
  return (
    <div
      data-glass-host=""
      className={`relative rounded-2xl border border-white/50 bg-white/75 backdrop-blur-md text-ink ${className}`}
    >
      <DeferredGlassLayer
        material="clear"
        surface="frosted"
        darkSurface="frosted"
        swell={false}
        backdrop={backdrop}
        mirror={mirror}
        repaintOnScroll={false}
        eager={eager}
      />
      <div className="relative z-10 w-full flex items-center justify-between gap-2">{children}</div>
    </div>
  );
}

/**
 * Mechanical spinning drum counter (code-split via dynamic import).
 */
export function RollingMetric({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);

  if (!match) {
    return <span className={className}>{value}</span>;
  }

  const [, prefix, numStr, suffix] = match;
  const target = Number(numStr);
  const startValue = target >= 10 ? Math.max(0, Math.floor(target * 0.65)) : 0;

  return (
    <span ref={ref} className={`inline-flex items-baseline tabular-nums ${className}`}>
      {prefix && <span>{prefix}</span>}
      {inView ? (
        <DynamicGlassCounter value={target} />
      ) : (
        <span>{startValue}</span>
      )}
      {suffix && <span>{suffix}</span>}
    </span>
  );
}

/**
 * Smooth swap helper for inline text/icon transitions.
 */
export function LiquidSwapText({
  textKey,
  children,
  className = "",
}: {
  textKey: string;
  children: ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <span className={`inline-flex items-center justify-center gap-2 leading-none ${className}`}>
        {children}
      </span>
    );
  }

  return (
    <span className={`relative inline-flex items-center justify-center leading-none ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={textKey}
          initial={{ opacity: 0, scale: 0.96, y: 2 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -2 }}
          transition={{ duration: 0.2, ease: LIQUID_EASE }}
          className="inline-flex items-center justify-center gap-2 leading-none"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const RIVET_POSITIONS: Record<"tl" | "tr" | "bl" | "br", CSSProperties> = {
  tl: { left: -0.5, top: -0.5, transform: "translate(-50%, -50%)" },
  tr: { right: -0.5, top: -0.5, transform: "translate(50%, -50%)" },
  bl: { left: -0.5, bottom: -0.5, transform: "translate(-50%, 50%)" },
  br: { right: -0.5, bottom: -0.5, transform: "translate(50%, 50%)" },
};

/**
 * Precision 7x7px blueprint rivets where vertical rails intersect horizontal dividers.
 */
export function BlueprintRivets({
  at = ["tl", "tr"],
  tone = "light",
}: {
  at?: Array<"tl" | "tr" | "bl" | "br">;
  tone?: "light" | "dark";
}) {
  const cls = tone === "dark" ? "rivet-dark" : "rivet-light";
  return (
    <>
      {at.map((corner) => (
        <i key={corner} aria-hidden="true" className={cls} style={RIVET_POSITIONS[corner]} />
      ))}
    </>
  );
}
