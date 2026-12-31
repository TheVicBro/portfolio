"use client";

import React, { useEffect, useRef, useState } from "react";
import type { GlassLayerProps } from "./glass-layer";

type GlassLayerComponent = React.ComponentType<GlassLayerProps>;

let glassLayerPromise: Promise<GlassLayerComponent> | null = null;
let LoadedGlassLayer: GlassLayerComponent | null = null;
let checkSettledFn: (() => boolean) | null = null;

function loadGlassLayer(): Promise<GlassLayerComponent> {
  if (!glassLayerPromise) {
    glassLayerPromise = import("./glass-layer").then((mod) => {
      LoadedGlassLayer = mod.GlassLayer;
      checkSettledFn = mod.isGlassEngineSettled;
      return mod.GlassLayer;
    });
  }
  return glassLayerPromise;
}

/**
 * Checks whether the code-split WebGL2 glass engine has finished compiling, warming (GPU
 * `fenceSync` signaled), and copying out all initial glass views — without pulling `engine.ts`
 * into the initial route bundle.
 */
export function checkGlassEngineSettled(): boolean {
  if (!checkSettledFn) return false;
  return checkSettledFn();
}

// Start fetching the code-split WebGL2 chunk at module evaluation time (in parallel with hydration!)
if (typeof window !== "undefined") {
  void loadGlassLayer();
}

let engineIdleReady = false;

export type DeferredGlassLayerProps = GlassLayerProps & {
  /** When true (Hero above-the-fold controls), mounts GlassLayer immediately once the parallel-prefetched chunk resolves so all Hero glass hosts compile together behind PageLoader. */
  eager?: boolean;
};

/**
 * Code-splits the WebGL2 Liquid Glass engine (`engine.ts`, `dom-snapshot.ts`, `glass-layer.tsx`)
 * out of the initial route bundle while starting the HTTP/2 download at module evaluation time.
 * Above-the-fold Hero controls (`eager`) mount immediately upon chunk load; below-the-fold controls
 * stay viewport-gated via IntersectionObserver so offscreen sections allocate zero canvases at boot.
 */
export function DeferredGlassLayer({ eager = false, ...props }: DeferredGlassLayerProps) {
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(eager);
  const [idleReady, setIdleReady] = useState(eager || engineIdleReady);
  const [Comp, setComp] = useState<GlassLayerComponent | null>(() => LoadedGlassLayer);

  // Resolve parallel-prefetched GlassLayer component into state with zero next/dynamic wrapper delay
  useEffect(() => {
    if (LoadedGlassLayer) {
      setComp(() => LoadedGlassLayer);
      return;
    }
    if (!inView || !idleReady) return;

    let cancelled = false;
    void loadGlassLayer().then((loaded) => {
      if (!cancelled) setComp(() => loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [inView, idleReady]);

  // Gate 1 (non-eager only): Wait until host is within 160px of viewport
  useEffect(() => {
    if (eager) {
      setInView(true);
      return;
    }

    const target = sentinelRef.current?.parentElement ?? sentinelRef.current;
    if (!target || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "160px 0px" }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [eager]);

  // Gate 2 (non-eager only): Wait until after first paint + short idle
  useEffect(() => {
    if (eager) {
      setIdleReady(true);
      return;
    }
    if (!inView) return;
    if (engineIdleReady) {
      setIdleReady(true);
      return;
    }

    let cancelled = false;
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const activate = () => {
      if (cancelled) return;
      engineIdleReady = true;
      setIdleReady(true);
    };

    const rafId = window.requestAnimationFrame(() => {
      const ric = (
        globalThis as unknown as {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback;
      if (typeof ric === "function") {
        idleId = ric(activate, { timeout: 200 });
      } else {
        timerId = globalThis.setTimeout(activate, 80);
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      const cic = (
        globalThis as unknown as { cancelIdleCallback?: (id: number) => void }
      ).cancelIdleCallback;
      if (idleId !== undefined && typeof cic === "function") {
        cic(idleId);
      }
      if (timerId !== undefined) globalThis.clearTimeout(timerId);
    };
  }, [eager, inView]);

  if (!inView || !idleReady || !Comp) {
    return (
      <span
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
    );
  }

  return <Comp {...props} />;
}
