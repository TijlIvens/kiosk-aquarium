"use client";

import { useEffect, useRef } from "react";
import {
  createAquarium,
  draw,
  dropFood,
  layout,
  setTheme,
  update,
  type AquariumState,
} from "./engine";
import { useThemeChoice } from "./themeStore";
import { resolveTheme } from "./themes";

export function Aquarium({ night = false }: { night?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<AquariumState | null>(null);
  // The choice is resolved inside effects: "auto" depends on today's date,
  // which must not be read during (pre)rendering.
  const themeChoice = useThemeChoice();
  const themeRef = useRef(themeChoice);

  // Switch theme in place, keeping the fish where they are.
  useEffect(() => {
    themeRef.current = themeChoice;
    if (stateRef.current) setTheme(stateRef.current, resolveTheme(themeChoice));
  }, [themeChoice]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const state = createAquarium(night, resolveTheme(themeRef.current));
    stateRef.current = state;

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

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      update(state, dt);
      draw(ctx, state);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      stateRef.current = null;
    };
  }, [night]);

  return (
    <canvas
      ref={canvasRef}
      className="block touch-none"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
