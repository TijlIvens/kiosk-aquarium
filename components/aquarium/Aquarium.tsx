"use client";

import { useEffect, useRef } from "react";
import {
  createAquarium,
  draw,
  hitTest,
  interact,
  layout,
  setTheme,
  stir,
  update,
} from "./engine";
import { getThemeChoice, getTimeChoice, type TimeChoice } from "./prefs";
import { darknessAt } from "./sky";
import { resolveTheme, type ThemeChoice } from "./themes";

/** Screen pixels a press may move and still count as a tap. */
const TAP_SLOP = 8;

/** How often "auto" theme and time-of-day are re-evaluated (ms). */
const AUTO_CHECK_MS = 10_000;

const targetDarkness = (choice: TimeChoice, date: Date) =>
  choice === "day" ? 0 : choice === "night" ? 1 : darknessAt(date);

export function Aquarium() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Preferences are read straight from the store (not via React state) so the
    // first frame already uses the saved choice instead of the SSR default.
    let themeChoice: ThemeChoice = getThemeChoice();
    let timeChoice: TimeChoice = getTimeChoice();
    const now = new Date();
    const state = createAquarium(resolveTheme(themeChoice, now), targetDarkness(timeChoice, now));

    const resize = () => {
      layout(state, window.innerWidth, window.innerHeight);
      canvas.width = state.W;
      canvas.height = state.H;
      canvas.style.width = `${state.W * state.scale}px`;
      canvas.style.height = `${state.H * state.scale}px`;
      ctx.imageSmoothingEnabled = false;
    };
    resize();
    window.addEventListener("resize", resize);

    // A tap pokes whatever is under it (or drops food); a drag stirs the water.
    const toLogical = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) / state.scale, y: (e.clientY - rect.top) / state.scale };
    };
    let press: {
      id: number;
      screenX: number;
      screenY: number;
      last: { x: number; y: number };
      dragging: boolean;
    } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (press) return;
      canvas.setPointerCapture(e.pointerId);
      press = { id: e.pointerId, screenX: e.clientX, screenY: e.clientY, last: toLogical(e), dragging: false };
    };

    const onPointerMove = (e: PointerEvent) => {
      const p = toLogical(e);
      if (!press || e.pointerId !== press.id) {
        if (e.pointerType === "mouse") {
          canvas.style.cursor = hitTest(state, p.x, p.y) ? "pointer" : "";
        }
        return;
      }
      if (!press.dragging) {
        press.dragging = Math.hypot(e.clientX - press.screenX, e.clientY - press.screenY) > TAP_SLOP;
      }
      if (press.dragging) {
        stir(state, p.x, p.y, Math.hypot(p.x - press.last.x, p.y - press.last.y));
        press.last = p;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      if (!press.dragging) {
        const rect = canvas.getBoundingClientRect();
        interact(
          state,
          (press.screenX - rect.left) / state.scale,
          (press.screenY - rect.top) / state.scale,
        );
      }
      press = null;
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (press && e.pointerId === press.id) press = null;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);

    let lastCheck = performance.now();
    const syncPrefs = (frameTime: number) => {
      const nextTheme = getThemeChoice();
      const nextTime = getTimeChoice();
      const changed = nextTheme !== themeChoice || nextTime !== timeChoice;
      if (!changed && frameTime - lastCheck < AUTO_CHECK_MS) return;
      themeChoice = nextTheme;
      timeChoice = nextTime;
      lastCheck = frameTime;
      const date = new Date();
      setTheme(state, resolveTheme(themeChoice, date));
      // The engine fades towards this; in auto it moves slowly with the sun.
      state.targetDarkness = targetDarkness(timeChoice, date);
    };

    let raf = 0;
    let last = performance.now();
    const tick = (frameTime: number) => {
      const dt = Math.min(0.1, (frameTime - last) / 1000);
      last = frameTime;
      syncPrefs(frameTime);
      update(state, dt);
      draw(ctx, state);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block touch-none"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
