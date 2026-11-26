"use client";

import { useEffect, useRef } from "react";
import { createAquarium, draw, dropFood, layout, setTheme, update } from "./engine";
import { getThemeChoice, getTimeChoice, type TimeChoice } from "./prefs";
import { darknessAt } from "./sky";
import { resolveTheme, type ThemeChoice } from "./themes";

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

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      dropFood(
        state,
        (e.clientX - rect.left) / state.scale,
        (e.clientY - rect.top) / state.scale,
      );
    };
    canvas.addEventListener("pointerdown", onPointerDown);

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
