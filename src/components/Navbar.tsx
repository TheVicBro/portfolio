"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { APPLE_EASE } from "./MotionPrimitives";
import { DeferredGlassLayer } from "./liquid-glass/DeferredGlassLayer";
import type { NavTabItem } from "./LiquidNavTabsClient";

type LiquidNavTabsProps = {
  items: NavTabItem[];
  activeIndex: number;
  surfaceMode: "light" | "dark";
  onSelect: (item: NavTabItem) => void;
};

let navTabsPromise: Promise<typeof import("./LiquidNavTabsClient")> | null = null;
let LoadedNavTabs: React.ComponentType<LiquidNavTabsProps> | null = null;
function loadLiquidNavTabs() {
  return (navTabsPromise ??= import("./LiquidNavTabsClient"));
}

/**
 * Pixel-identical CSS tab bar rendered immediately while `LiquidNavTabsClient` prefetches/mounts
 * so `VC`, all 4 section tabs, and `Resume` always appear together with zero pop-in or layout shift.
 */
function StaticNavTabsFallback({
  items,
  activeIndex,
  surfaceMode,
  onSelect,
}: LiquidNavTabsProps) {
  const isLight = surfaceMode === "light";
  return (
    <div
      role="tablist"
      aria-label="Sections"
      style={{ padding: "4px 4px" }}
      className={`relative isolate inline-flex h-11 items-center rounded-full backdrop-blur-xl select-none touch-pan-y ${
        isLight
          ? "border border-black/10 bg-white/80 text-ink"
          : "border border-white/15 bg-[#141519]/85 text-white"
      }`}
    >
      {items.map((item, idx) => {
        const selected = idx === activeIndex;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onSelect(item)}
            className={`relative z-10 h-full inline-flex items-center justify-center px-4 rounded-full text-[13px] font-medium leading-none text-current transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark ${
              selected
                ? isLight
                  ? "bg-black/[0.08] opacity-100"
                  : "bg-white/[0.16] opacity-100"
                : "opacity-65 hover:opacity-100"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export const NAV_ITEMS: NavTabItem[] = [
  { id: "career", label: "Career", querySection: "Career" },
  { id: "portfolio", label: "Work", querySection: "Portfolio" },
  { id: "about", label: "About", querySection: "About" },
  { id: "contact", label: "Contact", querySection: "Contact" },
];

type NavbarProps = {
  variant?: "home" | "case-study";
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
};

export default function Navbar({
  variant = "home",
  mobileOpen: controlledMobileOpen,
  onMobileOpenChange,
}: NavbarProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("career");
  const [surfaceMode, setSurfaceMode] = useState<"light" | "dark">(
    variant === "case-study" ? "light" : "dark"
  );
  const [showIsland, setShowIsland] = useState(variant === "case-study");
  const [dockMounted, setDockMounted] = useState(true);
  const [NavTabsComp, setNavTabsComp] = useState<React.ComponentType<LiquidNavTabsProps> | null>(
    () => LoadedNavTabs
  );

  // Load LiquidNavTabsClient immediately on mount so the floating dock initializes behind PageLoader
  useEffect(() => {
    if (LoadedNavTabs) {
      setNavTabsComp(() => LoadedNavTabs);
      return;
    }
    let cancelled = false;
    void loadLiquidNavTabs().then((mod) => {
      LoadedNavTabs = mod.default;
      if (!cancelled) setNavTabsComp(() => mod.default);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const navLockRef = useRef<{
    targetId: string;
    targetY: number;
    unlockTimer: number | null;
    settleTimer: number | null;
  } | null>(null);

  const clearNavLock = useCallback(() => {
    const lock = navLockRef.current;
    if (!lock) return;
    if (lock.unlockTimer !== null) window.clearTimeout(lock.unlockTimer);
    if (lock.settleTimer !== null) window.clearTimeout(lock.settleTimer);
    navLockRef.current = null;
  }, []);

  const syncActiveSectionFromViewport = useCallback(() => {
    const nearBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
    if (nearBottom) {
      setActiveSection("contact");
      return;
    }
    const focusY = window.innerHeight * 0.35;
    let matched: string | null = null;
    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= focusY && rect.bottom >= focusY) {
        matched = item.id;
        break;
      }
    }
    if (matched) setActiveSection(matched);
  }, []);

  const lockScrollSpy = useCallback(
    (targetId: string, durationMs = 1300) => {
      clearNavLock();
      setActiveSection(targetId);

      const el = document.getElementById(targetId);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const rawTop = el ? el.getBoundingClientRect().top + window.scrollY : 0;
      const targetY = Math.min(maxScroll, Math.max(0, rawTop));

      navLockRef.current = {
        targetId,
        targetY,
        unlockTimer: window.setTimeout(() => {
          clearNavLock();
        }, durationMs),
        settleTimer: null,
      };
    },
    [clearNavLock]
  );

  const mobileOpen = controlledMobileOpen ?? internalMobileOpen;
  const setMobileOpen = (open: boolean) => {
    if (onMobileOpenChange) onMobileOpenChange(open);
    else setInternalMobileOpen(open);
  };

  useEffect(() => {
    if (variant === "case-study") {
      setShowIsland(true);
      setDockMounted(true);
      setSurfaceMode("light");
      return;
    }

    const handleScroll = () => {
      const threshold = window.innerHeight * 0.55;
      const shouldShow = window.scrollY > threshold;
      setShowIsland(shouldShow);
      if (shouldShow) setDockMounted(true);

      // Detect if the light #about section is currently behind the fixed floating navbar
      const aboutEl = document.getElementById("about");
      if (aboutEl) {
        const rect = aboutEl.getBoundingClientRect();
        const navCenterY = 44;
        setSurfaceMode(rect.top <= navCenterY && rect.bottom >= navCenterY ? "light" : "dark");
      }

      // Release programmatic scroll-spy lock cleanly once the target destination is reached
      const lock = navLockRef.current;
      if (lock && Math.abs(window.scrollY - lock.targetY) <= 10 && lock.settleTimer === null) {
        lock.settleTimer = window.setTimeout(() => {
          clearNavLock();
        }, 120);
      }
    };

    const handleScrollEnd = () => {
      if (navLockRef.current) {
        clearNavLock();
      }
    };

    const handleManualInterrupt = () => {
      if (!navLockRef.current) return;
      clearNavLock();
      syncActiveSectionFromViewport();
    };

    const handleManualKey = (e: KeyboardEvent) => {
      if (!navLockRef.current) return;
      if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "PageUp" ||
        e.key === "PageDown" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === " "
      ) {
        clearNavLock();
        syncActiveSectionFromViewport();
      }
    };

    const handleExternalNavJump = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      if (id && NAV_ITEMS.some((item) => item.id === id)) {
        lockScrollSpy(id, prefersReducedMotion ? 160 : 1300);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("scrollend", handleScrollEnd);
    window.addEventListener("wheel", handleManualInterrupt, { passive: true });
    window.addEventListener("touchstart", handleManualInterrupt, { passive: true });
    window.addEventListener("keydown", handleManualKey, { passive: true });
    window.addEventListener("vc-nav-jump", handleExternalNavJump);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scrollend", handleScrollEnd);
      window.removeEventListener("wheel", handleManualInterrupt);
      window.removeEventListener("touchstart", handleManualInterrupt);
      window.removeEventListener("keydown", handleManualKey);
      window.removeEventListener("vc-nav-jump", handleExternalNavJump);
      clearNavLock();
    };
  }, [variant, clearNavLock, lockScrollSpy, syncActiveSectionFromViewport, prefersReducedMotion]);

  useEffect(() => {
    if (variant !== "home") return;

    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (navLockRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.08, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [variant]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobileOpen]);

  const navigateToSection = (item: NavTabItem) => {
    setMobileOpen(false);
    if (variant === "home") {
      lockScrollSpy(item.id, prefersReducedMotion ? 160 : 1300);
      document
        .getElementById(item.id)
        ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    } else {
      router.push(`/?section=${item.querySection}`);
    }
  };

  const handleBrandClick = () => {
    setMobileOpen(false);
    if (variant === "home") {
      clearNavLock();
      setActiveSection("career");
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    } else {
      router.push("/");
    }
  };

  const visibleItems = NAV_ITEMS.filter(
    (item) => !(variant === "case-study" && item.id === "portfolio")
  );
  const activeIndex =
    variant === "home"
      ? Math.max(
          0,
          visibleItems.findIndex((i) => i.id === activeSection)
        )
      : -1;

  const activeLabel =
    NAV_ITEMS.find((i) => i.id === activeSection)?.label ??
    (variant === "case-study" ? "Case Study" : "Menu");

  const isLight = surfaceMode === "light";
  const isDockVisible = showIsland && !mobileOpen;

  return (
    <>
      {/* Centered Floating WebGL2 Liquid Glass Navigation Dock (stays mounted once triggered to avoid WebGL2 teardown/remount churn) */}
      {dockMounted && (
        <div
          aria-hidden={!isDockVisible || undefined}
          className="fixed top-4 md:top-5 inset-x-0 z-50 flex justify-center pointer-events-none px-4"
        >
          <motion.header
            key="liquid-glass-nav-dock"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }}
            animate={
              isDockVisible
                ? { opacity: 1, y: 0, scale: 1 }
                : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -14, scale: 0.96 }
            }
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            className={`${
              isDockVisible ? "pointer-events-auto" : "pointer-events-none"
            } max-w-full flex items-center gap-2`}
          >
              {/* Desktop: VC button + Real WebGL2 Optical Magnifying Lens Tab Bar + Resume */}
              <div className="hidden md:flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBrandClick}
                  data-glass-host=""
                  aria-label="Victor Chung — Back to top"
                  className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-xl font-display text-[13px] font-semibold ${
                    isLight
                      ? "border border-black/10 bg-white/80 text-ink"
                      : "border border-white/15 bg-[#141519]/85 text-white"
                  }`}
                >
                  <DeferredGlassLayer
                    material="clear"
                    surface="hybrid"
                    darkSurface="frosted"
                    floating
                    mirror={false}
                    eager
                  />
                  <span className="relative z-10 text-current">{PROFILE.initials}</span>
                </button>

                {variant === "case-study" && (
                  <Link
                    href="/?section=Portfolio"
                    data-glass-host=""
                    className="relative inline-flex h-11 items-center gap-1.5 rounded-full border border-black/10 bg-white/80 backdrop-blur-xl px-4 text-[13px] font-medium text-accent"
                  >
                    <DeferredGlassLayer
                      material="clear"
                      surface="hybrid"
                      darkSurface="frosted"
                      floating
                      mirror={false}
                      eager
                    />
                    <ArrowLeft className="relative z-10 w-3.5 h-3.5 text-accent" />
                    <span className="relative z-10 text-accent">Selected Work</span>
                  </Link>
                )}

                {NavTabsComp ? (
                  <NavTabsComp
                    items={visibleItems}
                    activeIndex={activeIndex}
                    surfaceMode={surfaceMode}
                    onSelect={navigateToSection}
                  />
                ) : (
                  <StaticNavTabsFallback
                    items={visibleItems}
                    activeIndex={activeIndex}
                    surfaceMode={surfaceMode}
                    onSelect={navigateToSection}
                  />
                )}

                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-glass-host=""
                  className="relative inline-flex h-11 items-center gap-1 rounded-full bg-[#141519] text-white px-4 text-[13px] font-semibold"
                >
                  <DeferredGlassLayer material="tinted" surface="hybrid" floating eager />
                  <span className="relative z-10">Resume</span>
                  <ArrowUpRight className="relative z-10 w-3.5 h-3.5" />
                </a>
              </div>

              {/* Mobile compact glass pill */}
              <div
                className={`md:hidden rounded-full px-2 py-1.5 flex items-center gap-1.5 backdrop-blur-xl shadow-lg ${
                  isLight
                    ? "bg-white/85 border border-black/10 text-ink"
                    : "liquid-glass-dark text-white"
                }`}
              >
                <button
                  type="button"
                  onClick={handleBrandClick}
                  className="px-3 py-1 rounded-full font-display text-[13px] font-semibold"
                  aria-label="Victor Chung — Back to top"
                >
                  {PROFILE.initials}
                </button>
                <span
                  className={`w-[1px] h-4 ${isLight ? "bg-black/15" : "bg-white/[0.14]"}`}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-full text-[13px] font-medium"
                  aria-label="Open navigation menu"
                  aria-expanded={mobileOpen}
                >
                  <span>{activeLabel}</span>
                  <span className="flex flex-col gap-[3.5px]" aria-hidden="true">
                    <span
                      className={`w-3.5 h-[1.5px] rounded-full ${
                        isLight ? "bg-ink" : "bg-white"
                      }`}
                    />
                    <span
                      className={`w-3.5 h-[1.5px] rounded-full ${
                        isLight ? "bg-ink/70" : "bg-white/70"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </motion.header>
          </div>
      )}

      {/* Full-Screen High-Contrast Obsidian Editorial Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="editorial-mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: APPLE_EASE }}
            className="fixed inset-0 z-50 bg-[#08090A]/95 backdrop-blur-2xl text-white flex flex-col justify-between p-6 sm:p-10"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleBrandClick}
                className="font-display text-[15px] font-semibold tracking-[-0.02em] text-white"
              >
                {PROFILE.name}
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-10 h-10 rounded-full liquid-glass-dark flex items-center justify-center text-white"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex flex-col gap-3 my-auto">
              {variant === "case-study" && (
                <Link
                  href="/?section=Portfolio"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 text-lg font-medium text-accent-dark mb-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Selected Work
                </Link>
              )}
              {NAV_ITEMS.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToSection(item)}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04, ease: APPLE_EASE }}
                  className="text-left font-display text-4xl sm:text-5xl font-semibold tracking-[-0.04em] text-white/90 hover:text-white transition-colors py-1"
                >
                  {item.label}
                </motion.button>
              ))}
            </nav>

            <div className="pt-6 border-t border-white/[0.1] flex flex-wrap items-center justify-between gap-4 text-[14px]">
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-obsidian px-5 py-2.5 font-medium"
              >
                Resume
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <div className="flex items-center gap-5 text-white/65">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
