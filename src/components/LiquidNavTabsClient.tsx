"use client";

import React, { useEffect, useRef } from "react";
import { drawAround, drawDom } from "./liquid-glass/dom-snapshot";
import {
  getGlassEngine,
  rgbCss,
  settled,
  surfaceColorOf,
  type GlassView,
  type Rgb,
} from "./liquid-glass/engine";
import { GlassLayer, stretchGlass, type GlassOptics } from "./liquid-glass/glass-layer";
import { paintOptions } from "./liquid-glass/glass-lens";
import { faceOf } from "./liquid-glass/glass-surface";
import {
  createTabBarMotion,
  TAB_BAR,
  type TabBarFrame,
  type TabBarSize,
} from "./liquid-glass/glass-tab-bar-motion";

export type NavTabItem = {
  id: string;
  label: string;
  querySection: string;
};

const BAR_OPTICS: GlassOptics = { pointerLight: false };
const BAR_FLASH = 0.25;
const LENS_SHADE = (80 * 1.35) / 120;
const PILL_OVER = 0;
const PILL_INSET_Y = 4;
const ROW_IN = 4;
const STRETCH = 0.16;
const ROOM = 36;
const PAD = { x: 28, top: 18, bottom: 38 };
const COVERS = 0.25;

/**
 * Code-split WebGL2 Optical Magnifying Lens Floating Tab Bar.
 * Loaded dynamically by Navbar so `engine.ts` and `dom-snapshot.ts` never block initial load.
 */
export default function LiquidNavTabsClient({
  items,
  activeIndex,
  surfaceMode,
  onSelect,
}: {
  items: NavTabItem[];
  activeIndex: number;
  surfaceMode: "light" | "dark";
  onSelect: (item: NavTabItem) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const surfaceModeRef = useRef(surfaceMode);
  surfaceModeRef.current = surfaceMode;
  const selectIndexRef = useRef<((i: number) => void) | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const pill = pillRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const engine = getGlassEngine();
    if (!host || !pill || !canvas || !ctx || !engine) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tabs = () => Array.from(host.querySelectorAll<HTMLElement>('[role="tab"]'));
    const chosen = () => tabs().findIndex((el) => el.getAttribute("aria-selected") === "true");
    const measure = (): TabBarSize => ({
      w: host.clientWidth,
      h: host.clientHeight,
      slots: tabs().map((el) => ({
        x: el.offsetLeft + el.offsetWidth / 2,
        w: el.offsetWidth + 2 * PILL_OVER,
      })),
    });

    let size = measure();
    const barMotion = createTabBarMotion(size, Math.max(0, chosen()));
    let now: TabBarFrame | null = null;
    let stopDriving: (() => void) | null = null;
    let lost = false;

    const page = { canvas: document.createElement("canvas"), stale: true };
    const labels = { canvas: document.createElement("canvas"), stale: true, shown: false };
    let surface: Rgb = surfaceModeRef.current === "light" ? [0.98, 0.98, 0.99] : [0.06, 0.06, 0.08];
    let pillColor =
      surfaceModeRef.current === "light" ? "rgba(11,11,12,0.08)" : "rgba(255,255,255,0.16)";

    const dprNow = () => Math.min(window.devicePixelRatio || 1, 2);
    const fit = (c: HTMLCanvasElement, w: number, h: number) => {
      const dpr = dprNow();
      c.width = Math.max(1, Math.round(w * dpr));
      c.height = Math.max(1, Math.round(h * dpr));
      const x = c.getContext("2d")!;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      return x;
    };

    const restAt = () => {
      const r = host.getBoundingClientRect();
      return {
        left: r.left + r.width / 2 - (now?.bar.x ?? 0) - size.w / 2,
        top: r.top + r.height / 2 - (now?.bar.y ?? 0) - size.h / 2,
      };
    };

    const takePage = () => {
      page.stale = false;
      const s = engine.resolveColor(surfaceColorOf(host.parentElement));
      surface = [s[0], s[1], s[2]];
      const x = PAD.x + ROOM;
      const y = PAD.bottom + ROOM;
      const at = restAt();
      const pc = fit(page.canvas, size.w + 2 * x, size.h + 2 * y);
      pc.fillStyle = rgbCss(surface);
      pc.fillRect(0, 0, size.w + 2 * x, size.h + 2 * y);
      drawDom(pc, document.body, {
        origin: { left: at.left - x, top: at.top - y },
        region: {
          left: at.left - x,
          top: at.top - y,
          right: at.left + size.w + x,
          bottom: at.top + size.h + y,
        },
        skip: (el) => el === host || el.hasAttribute("data-glass-skip"),
        onStale: () => {
          page.stale = true;
          again();
        },
      });
    };

    const takeLabels = () => {
      labels.stale = labels.shown = false;
      const isLight =
        host.dataset.glassTone === "light" ||
        (!host.dataset.glassTone && surfaceModeRef.current === "light");
      const accent = isLight ? "#0b0b0c" : "#ffffff";
      pillColor = isLight ? "rgba(11,11,12,0.08)" : "rgba(255,255,255,0.16)";
      const lc = fit(labels.canvas, size.w, size.h);
      const { translate, scale } = host.style;
      host.style.translate = host.style.scale = "";
      paintOptions(
        lc,
        null,
        host,
        accent,
        () => accent,
        () => {
          labels.stale = true;
          again();
        }
      );
      host.style.translate = translate;
      host.style.scale = scale;
    };

    const again = () => {
      view.repaint = true;
      engine.wake();
    };

    const pillHeight = (f: TabBarFrame) => (size.h - 2 * PILL_INSET_Y + f.lens.grow) * f.lens.sy;

    const restPill = (idx: number) => {
      const slot = size.slots[idx];
      if (!slot) {
        pill.style.opacity = "0";
        return;
      }
      pill.style.left = `${(slot.x - slot.w / 2).toFixed(2)}px`;
      pill.style.top = `${PILL_INSET_Y}px`;
      pill.style.bottom = `${PILL_INSET_Y}px`;
      pill.style.width = `${slot.w.toFixed(2)}px`;
      pill.style.height = "auto";
      pill.style.opacity = "1";
    };

    const stop = () => {
      stopDriving?.();
      stopDriving = null;
      now = null;
      host.style.translate = host.style.scale = "";
      delete host.dataset.glassMoving;
      canvas.style.opacity = "0";
      restPill(Math.max(0, chosen()));
      stretchGlass(host, 1, 1, STRETCH);
      view.dirty = true;
      engine.wake();
    };

    const step = (dt: number) => {
      const f = barMotion.step(dt);
      if (!f.moving) {
        stop();
        return false;
      }
      now = f;
      const { bar, lens, up } = f;
      host.style.translate = `${bar.x.toFixed(3)}px ${bar.y.toFixed(3)}px`;
      host.style.scale = `${bar.sx.toFixed(5)} ${bar.sy.toFixed(5)}`;
      stretchGlass(host, bar.sx, bar.sy, STRETCH);
      const h = pillHeight(f);
      pill.style.left = `${(lens.x - lens.w / 2).toFixed(2)}px`;
      pill.style.top = `${((size.h - h) / 2).toFixed(2)}px`;
      pill.style.bottom = "auto";
      pill.style.width = `${lens.w.toFixed(2)}px`;
      pill.style.height = `${h.toFixed(2)}px`;
      pill.style.opacity = (1 - up).toFixed(3);
      canvas.style.opacity = Math.min(1, up / COVERS).toFixed(3);
      if (up >= COVERS) host.dataset.glassMoving = "";
      else delete host.dataset.glassMoving;
      return true;
    };

    const run = () => {
      stopDriving ??= engine.drive(step);
      engine.wake();
    };

    const view: GlassView = {
      canvas,
      ctx,
      dirty: false,
      visible: false,
      step: (_, still) => {
        if (still && now) {
          barMotion.release(false);
          barMotion.rest(Math.max(0, chosen()));
          stop();
        }
        return !!now;
      },
      lens: () => {
        const f = now;
        if (!f || f.up < 0.002) return null;
        const { bar, lens, up } = f;
        const h = pillHeight(f);
        const unit = (size.h - 2 * PILL_INSET_Y) / 80;
        const width = size.w + 2 * PAD.x;
        const height = size.h + PAD.top + PAD.bottom;
        const at = restAt();
        const isDark = host.dataset.glassTone === "dark";
        return {
          left: -PAD.x,
          top: -PAD.top,
          width,
          height,
          unit,
          cx: PAD.x + lens.x,
          cy: PAD.top + size.h / 2,
          hx: lens.w / 2,
          hy: h / 2,
          radius: 999,
          bodyX: 0,
          face: faceOf("frosted", lens.w, h, isDark),
          bevel: 62 * LENS_SHADE,
          shadow: 0.12,
          shadowSoftness: 34 * LENS_SHADE,
          shadowOffset: 22 * LENS_SHADE,
          cursorLight: true,
          pointerLight: true,
          strength: Math.max(up, 1e-4),
          color: surface,
          surface,
          edgeClear: 0,
          refraction: {
            paint: (back, front, kept) => {
              if (page.stale) takePage();
              if (labels.stale) takeLabels();
              back.translate(PAD.x, PAD.top);
              const { w, h: tall } = size;
              back.save();
              back.translate(w / 2, tall / 2);
              back.scale(1 / bar.sx, 1 / bar.sy);
              back.translate(-w / 2, -tall / 2);
              back.drawImage(
                page.canvas,
                -bar.x - PAD.x - ROOM,
                -bar.y - PAD.bottom - ROOM,
                w + 2 * (PAD.x + ROOM),
                tall + 2 * (PAD.bottom + ROOM)
              );
              const glass = host.querySelector<HTMLCanvasElement>(":scope > canvas");
              if (glass && glass !== canvas && glass.width > 1) {
                back.drawImage(
                  settled(glass),
                  parseFloat(glass.style.left),
                  parseFloat(glass.style.top),
                  parseFloat(glass.style.width),
                  parseFloat(glass.style.height)
                );
              }
              back.restore();
              if (up < 1) {
                back.globalAlpha = 1 - up;
                back.fillStyle = pillColor;
                back.beginPath();
                back.roundRect(
                  lens.x - lens.w / 2,
                  (tall - h) / 2,
                  lens.w,
                  h,
                  Math.min(lens.w, h) / 2
                );
                back.fill();
                back.globalAlpha = 1;
              }
              if (kept && labels.shown) return "back";
              labels.shown = true;
              front.translate(PAD.x, PAD.top);
              front.drawImage(labels.canvas, 0, 0, w, tall);
            },
            refract: 0,
            magnify: 0,
            dispersion: 0,
            tab: {
              lift: Math.max(up, 1e-4),
              size: f.size,
              zoom: 1 + TAB_BAR.magnify * f.size,
              dark: isDark,
            },
            blurCenter: 0,
            blurEdge: 0,
            frost: 0,
          },
          reflection: {
            height: size.h,
            paint: (around, reach) => {
              drawAround(
                around,
                document.body,
                { left: at.left - PAD.x, top: at.top - PAD.top, width, height },
                reach,
                {
                  skip: (el) => el === canvas || el.hasAttribute("data-glass-skip"),
                  onStale: again,
                }
              );
            },
          },
          screenX: at.left + bar.x + size.w / 2 + (lens.x - size.w / 2) * bar.sx,
          screenY: at.top + bar.y + size.h / 2,
        };
      },
      lost: () => {
        lost = true;
        barMotion.release(false);
        stop();
      },
    };

    selectIndexRef.current = (i) => {
      if (i < 0) {
        pill.style.opacity = "0";
        return;
      }
      if (barMotion.held || i === barMotion.selected) {
        if (!now) restPill(i);
        return;
      }
      if (lost || reduced.matches || !view.visible) {
        barMotion.rest(i);
        if (now) stop();
        else restPill(i);
        return;
      }
      if (!now) {
        size = measure();
        barMotion.layout(size);
        barMotion.rest(barMotion.selected);
      }
      labels.stale = true;
      barMotion.select(i);
      run();
    };

    let finger = -1;
    let rest = { left: 0, top: 0 };
    let letGoAt = -Infinity;
    const local = (e: PointerEvent) => ({ x: e.clientX - rest.left, y: e.clientY - rest.top });

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== finger) return;
      barMotion.move(local(e));
      run();
    };
    const letGo = () => {
      finger = -1;
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== finger) return;
      letGo();
      const chose = e.type === "pointerup";
      const i = barMotion.release(chose);
      run();
      if (!chose) return;
      letGoAt = performance.now();
      if (itemsRef.current[i]) {
        onSelectRef.current(itemsRef.current[i]);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || finger !== -1 || lost || reduced.matches || !view.visible) return;
      if (!now) {
        size = measure();
        barMotion.layout(size);
        barMotion.rest(Math.max(0, chosen()));
      }
      rest = restAt();
      page.stale = labels.stale = true;
      if (!barMotion.press(local(e))) return;
      finger = e.pointerId;
      addEventListener("pointermove", onMove);
      addEventListener("pointerup", onUp);
      addEventListener("pointercancel", onUp);
      run();
    };
    const onClick = (e: MouseEvent) => {
      if (!e.isTrusted || e.detail === 0 || performance.now() - letGoAt > 500) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const onDragStart = (e: DragEvent) => {
      if (finger !== -1) e.preventDefault();
    };
    const onScroll = () => {
      if (!now) return;
      page.stale = true;
      again();
    };

    host.addEventListener("pointerdown", onDown);
    host.addEventListener("click", onClick, { capture: true });
    host.addEventListener("dragstart", onDragStart);
    addEventListener("scroll", onScroll, { passive: true, capture: true });

    const io = new IntersectionObserver((entries) => {
      view.visible = entries[entries.length - 1].isIntersecting;
    });
    io.observe(host);

    const ro = new ResizeObserver(() => {
      if (host.clientWidth === size.w && host.clientHeight === size.h) return;
      size = measure();
      barMotion.layout(size);
      page.stale = labels.stale = true;
      if (!now) {
        barMotion.rest(barMotion.selected);
        restPill(Math.max(0, chosen()));
      }
    });
    ro.observe(host);

    engine.add(view);
    engine.prepare(["tab", "lit", "tex"], true);
    stretchGlass(host, 1, 1, STRETCH);
    restPill(Math.max(0, activeIndex));

    return () => {
      letGo();
      stop();
      engine.remove(view);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("click", onClick, { capture: true });
      host.removeEventListener("dragstart", onDragStart);
      removeEventListener("scroll", onScroll, { capture: true });
      selectIndexRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  useEffect(() => {
    selectIndexRef.current?.(activeIndex);
  }, [activeIndex]);

  const isLight = surfaceMode === "light";

  return (
    <div
      ref={hostRef}
      role="tablist"
      aria-label="Sections"
      data-glass-host=""
      style={{ padding: `4px ${ROW_IN}px` }}
      className={`relative isolate inline-flex h-11 items-center rounded-full backdrop-blur-xl select-none touch-pan-y ${
        isLight
          ? "border border-black/10 bg-white/80 text-ink"
          : "border border-white/15 bg-[#141519]/85 text-white"
      }`}
    >
      <GlassLayer
        material="clear"
        surface="hybrid"
        darkSurface="frosted"
        floating
        swell={false}
        flash={BAR_FLASH}
        slack={{ x: 40, y: 40, fixedWidth: true }}
        optics={BAR_OPTICS}
      />

      {/* Resting pill behind selected tab */}
      <span
        ref={pillRef}
        aria-hidden="true"
        className={`nav-tab-pill pointer-events-none absolute rounded-full ${
          isLight ? "bg-black/[0.08]" : "bg-white/[0.16]"
        }`}
      />

      {/* WebGL2 optical magnifying lens canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-glass-skip=""
        className="pointer-events-none absolute z-20 opacity-0"
        style={{
          left: -PAD.x,
          top: -PAD.top,
          width: `calc(100% + ${2 * PAD.x}px)`,
          height: `calc(100% + ${PAD.top + PAD.bottom}px)`,
        }}
      />

      {items.map((item, idx) => {
        const selected = idx === activeIndex;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onSelect(item)}
            className={`relative z-10 h-full inline-flex items-center justify-center px-4 rounded-full text-[13px] font-medium leading-none text-current transition-opacity duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-dark ${
              selected ? "opacity-100" : "opacity-65 hover:opacity-100"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
