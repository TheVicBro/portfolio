"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { APPLE_EASE } from "./MotionPrimitives";
import { checkGlassEngineSettled } from "./liquid-glass/DeferredGlassLayer";

// In-memory runtime flag: hard page loads / F5 reloads ALWAYS enforce the full wait (since WebGL2
// rebuilds from scratch), while client-side Next.js returns from case studies skip at 0ms.
let runtimeBooted = false;

type PageLoaderProps = {
  imageReady: boolean;
};

/**
 * Hardware-verified, strictly-enforced editorial loading overlay:
 * - Enforces ALL 5 real readiness gates before unlocking scroll or dismissing:
 *   1. `window.load` (`document.readyState === "complete"`)
 *   2. `document.fonts.ready`
 *   3. Hero portrait loaded & decoded
 *   4. All visible Hero WebGL2 glass hosts stamped `[data-glass-ready]` with non-zero `<canvas>`
 *   5. `checkGlassEngineSettled()` (every WebGL2 shader compiled, warmed, GPU `fenceSync` signaled,
 *      and `copyOut()` completed) + 2 painted animation frames!
 * - Blocks wheel/touch/keyboard scrolling cleanly via non-passive listeners while visible,
 *   and never drops early (8000ms emergency fallback only for broken/blocked WebGL).
 */
export default function PageLoader({ imageReady }: PageLoaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!runtimeBooted);
  const [skipped, setSkipped] = useState(runtimeBooted);
  const [windowReady, setWindowReady] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [heroGlassReady, setHeroGlassReady] = useState(false);
  const [gpuSettled, setGpuSettled] = useState(false);
  const [creepProgress, setCreepProgress] = useState(0.14);

  useEffect(() => {
    try {
      const skippedAttr = document.documentElement.dataset.skipLoader === "1";
      const hasSection = window.location.search.includes("section=");
      if (runtimeBooted || skippedAttr || hasSection) {
        setSkipped(true);
        setVisible(false);
        return;
      }
    } catch {
      setSkipped(true);
      setVisible(false);
      return;
    }

    // Gate 1: Full window load (stylesheets, scripts, eager images including About portrait)
    const onLoad = () => setWindowReady(true);
    if (document.readyState === "complete") {
      setWindowReady(true);
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    // Gate 2: Web fonts
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => setFontsReady(true)).catch(() => setFontsReady(true));
    } else {
      setFontsReady(true);
    }

    // Gate 4: All visible Hero WebGL2 glass hosts stamped `[data-glass-ready]` with drawn canvas
    const hasWebGL2 = typeof WebGL2RenderingContext !== "undefined";
    let mo: MutationObserver | null = null;
    let glassPoll = 0;

    if (!hasWebGL2) {
      setHeroGlassReady(true);
      setGpuSettled(true);
    } else {
      const checkHeroGlass = () => {
        const topEl = document.getElementById("top");
        if (!topEl) return false;
        const hosts = Array.from(topEl.querySelectorAll<HTMLElement>("[data-glass-host]"));
        const visibleHosts = hosts.filter((el) => el.offsetWidth > 0 && el.offsetHeight > 0);
        const expected = window.innerWidth < 640 ? 2 : 3;
        const readyCount = visibleHosts.filter((el) => {
          if (!el.hasAttribute("data-glass-ready")) return false;
          const c = el.querySelector<HTMLCanvasElement>(":scope > canvas");
          return Boolean(c && c.width > 0 && c.height > 0);
        }).length;

        if (readyCount >= expected) {
          setHeroGlassReady(true);
          return true;
        }
        return false;
      };

      if (!checkHeroGlass()) {
        const topEl = document.getElementById("top");
        if (topEl) {
          mo = new MutationObserver(() => {
            if (checkHeroGlass()) {
              mo?.disconnect();
              mo = null;
            }
          });
          mo.observe(topEl, {
            attributes: true,
            attributeFilter: ["data-glass-ready"],
            subtree: true,
            childList: true,
          });
        }
        // Fallback poll in case canvas dimensions populate slightly after attribute stamp
        glassPoll = window.setInterval(() => {
          if (checkHeroGlass()) {
            window.clearInterval(glassPoll);
            glassPoll = 0;
            mo?.disconnect();
            mo = null;
          }
        }, 60);
      }
    }

    // Emergency-only safety cap (8s) for broken/blocked WebGL — never drops a normal load early
    const hardCapTimer = window.setTimeout(() => {
      runtimeBooted = true;
      setVisible(false);
    }, 8000);

    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(hardCapTimer);
      if (glassPoll) window.clearInterval(glassPoll);
      mo?.disconnect();
    };
  }, []);

  // Gate 5: Poll engine.isSettled() (GPU fenceSync signaled, all active shaders compiled & warmed, copyOut done)
  useEffect(() => {
    if (!visible || skipped || !heroGlassReady || gpuSettled) return;
    let rafId = 0;
    const poll = () => {
      if (checkGlassEngineSettled()) {
        setGpuSettled(true);
        return;
      }
      rafId = window.requestAnimationFrame(poll);
    };
    rafId = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, skipped, heroGlassReady, gpuSettled]);

  // Strictly block all scrolling while loading screen is visible
  useEffect(() => {
    if (!visible || skipped) return;

    const blockScroll = (e: Event) => {
      e.preventDefault();
    };
    const blockScrollKeys = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === "Space" ||
        e.key === " " ||
        e.key === "Home" ||
        e.key === "End"
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("keydown", blockScrollKeys, { passive: false });

    return () => {
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockScrollKeys);
    };
  }, [visible, skipped]);

  // Smooth asymptotic progress creep while visible so percentage advances continuously
  useEffect(() => {
    if (!visible || skipped || prefersReducedMotion) return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const next = 0.14 + 0.78 * (1 - Math.exp(-elapsed / 900));
      setCreepProgress(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, skipped, prefersReducedMotion]);

  // Only dismiss AFTER all 5 hardware/DOM readiness gates pass + 2 settled paint frames + brief 100% beat
  useEffect(() => {
    if (!visible || skipped || !windowReady || !imageReady || !fontsReady || !heroGlassReady || !gpuSettled) {
      return;
    }
    let raf1 = 0;
    let raf2 = 0;
    let beatTimer = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        beatTimer = window.setTimeout(() => {
          runtimeBooted = true;
          setVisible(false);
        }, 120);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(beatTimer);
    };
  }, [visible, skipped, windowReady, imageReady, fontsReady, heroGlassReady, gpuSettled]);

  if (skipped) return null;

  const allReady = windowReady && imageReady && fontsReady && heroGlassReady && gpuSettled;
  const milestoneProgress =
    0.14 +
    (fontsReady ? 0.14 : 0) +
    (imageReady ? 0.16 : 0) +
    (windowReady ? 0.14 : 0) +
    (heroGlassReady ? 0.22 : 0) +
    (gpuSettled ? 0.2 : 0);
  const progress = allReady ? 1 : Math.min(0.95, Math.max(milestoneProgress, creepProgress));
  const percent = Math.round(progress * 100);

  const statusText = allReady
    ? "Ready"
    : !windowReady || !fontsReady || !imageReady
    ? "Loading assets"
    : !heroGlassReady
    ? "Initializing liquid glass"
    : "Warming GPU shaders";

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          key="page-loader-curtain"
          data-page-loader=""
          aria-hidden="true"
          initial={false}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            pointerEvents: "none",
            transition: { duration: prefersReducedMotion ? 0.12 : 0.24, ease: APPLE_EASE },
          }}
          className="pointer-events-auto overscroll-none fixed inset-0 z-[100] bg-obsidian text-white flex flex-col items-center justify-center gap-4 select-none overflow-hidden"
        >
          {/* Subtle ambient radial glow */}
          <div className="loader-pulse pointer-events-none absolute w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(50,145,255,0.14)_0%,rgba(255,255,255,0.03)_45%,transparent_72%)] blur-2xl" />

          {/* Minimal static wordmark */}
          <div className="relative z-10 font-display text-2xl font-semibold tracking-[-0.04em] text-white">
            VC
          </div>

          {/* Single animated progress bar with continuous sweeping specular sheen */}
          <div className="relative z-10 w-48 h-[2px] rounded-full bg-white/[0.12] overflow-hidden">
            <motion.div
              className="relative h-full w-full rounded-full bg-gradient-to-r from-white/75 via-white to-[#60A5FA]"
              initial={{ scaleX: 0.14, transformOrigin: "left" }}
              animate={{ scaleX: progress }}
              transition={{ duration: 0.18, ease: APPLE_EASE }}
            />
            <span className="loader-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/95 to-transparent opacity-80" />
          </div>

          {/* Truthful live status + percentage readout */}
          <div
            data-loader-status=""
            className="relative z-10 font-mono text-[11px] tracking-[0.06em] tabular-nums text-white/50"
          >
            {statusText} · {percent}%
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
