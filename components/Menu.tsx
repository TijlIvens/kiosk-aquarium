"use client";

import { useEffect, useRef, useState } from "react";
import {
  cycleThemeChoice,
  cycleTimeChoice,
  setThemeChoice,
  setTimeChoice,
  useAutoIsNight,
  useAutoTheme,
  useThemeChoice,
  useTimeChoice,
} from "@/components/aquarium/prefs";
import { THEMES, THEME_IDS } from "@/components/aquarium/themes";

/** Height (px) of the strip at the bottom of the screen where a swipe-up can start. */
const EDGE = 48;
/** Distance (px) a swipe must travel to open or close the menu. */
const THRESHOLD = 60;
/** Movement (px) before a touch on the open menu counts as a drag rather than a tap. */
const SLOP = 6;

type Gesture = {
  id: number;
  startY: number;
  from: "closed" | "open";
  dragging: boolean;
};

export function Menu() {
  const themeChoice = useThemeChoice();
  const timeChoice = useTimeChoice();
  const autoTheme = useAutoTheme();
  const autoIsNight = useAutoIsNight();
  const [open, setOpen] = useState(false);
  /** While a finger is dragging the sheet: how much of it is visible, 0..1. */
  const [drag, setDrag] = useState<number | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
    if (open) sheetRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Keyboard: M toggles the menu, T/N cycle theme/time, Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? "")) return;
      if (e.key === "m" || e.key === "M") setOpen((o) => !o);
      else if (e.key === "t" || e.key === "T") cycleThemeChoice();
      else if (e.key === "n" || e.key === "N") cycleTimeChoice();
      else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Touch: swipe up from the bottom edge to open, swipe down to close.
  useEffect(() => {
    let g: Gesture | null = null;
    const height = () => sheetRef.current?.offsetHeight || 1;

    const onDown = (e: PointerEvent) => {
      if (g || e.pointerType === "mouse") return;
      if (openRef.current) {
        g = { id: e.pointerId, startY: e.clientY, from: "open", dragging: false };
      } else if (e.clientY >= window.innerHeight - EDGE) {
        // Keep the aquarium from treating the swipe as a feeding tap.
        e.stopPropagation();
        g = { id: e.pointerId, startY: e.clientY, from: "closed", dragging: true };
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return;
      const up = g.startY - e.clientY;
      if (g.from === "closed") {
        setDrag(Math.max(0, Math.min(1, up / height())));
      } else {
        if (!g.dragging && -up > SLOP) g.dragging = true;
        if (g.dragging) setDrag(Math.max(0, Math.min(1, 1 + up / height())));
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return;
      const up = g.startY - e.clientY;
      if (g.from === "closed" && up > THRESHOLD) setOpen(true);
      if (g.from === "open" && g.dragging) {
        if (-up > THRESHOLD) setOpen(false);
        // A drag that ends on a link shouldn't also follow it. The synthetic
        // click (if any) fires right after pointerup, so only block briefly.
        const block = (ev: MouseEvent) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        window.addEventListener("click", block, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", block, { capture: true }), 100);
      }
      g = null;
      setDrag(null);
    };

    const onCancel = (e: PointerEvent) => {
      if (g && e.pointerId === g.id) {
        g = null;
        setDrag(null);
      }
    };

    const opts = { capture: true };
    window.addEventListener("pointerdown", onDown, opts);
    window.addEventListener("pointermove", onMove, opts);
    window.addEventListener("pointerup", onUp, opts);
    window.addEventListener("pointercancel", onCancel, opts);
    return () => {
      window.removeEventListener("pointerdown", onDown, opts);
      window.removeEventListener("pointermove", onMove, opts);
      window.removeEventListener("pointerup", onUp, opts);
      window.removeEventListener("pointercancel", onCancel, opts);
    };
  }, []);

  const shown = drag ?? (open ? 1 : 0);
  const transition = drag === null ? "300ms cubic-bezier(0.2, 0.8, 0.2, 1)" : "0s";

  return (
    <>
      <div
        aria-hidden
        className="fixed inset-0 z-10 touch-none bg-[#03091e]/50"
        style={{
          opacity: shown,
          pointerEvents: open ? "auto" : "none",
          transition: `opacity ${transition}`,
        }}
        onClick={() => setOpen(false)}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        inert={!open}
        className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md touch-none select-none outline-none"
        style={{
          transform: `translateY(${(1 - shown) * 100}%)`,
          transition: `transform ${transition}`,
        }}
      >
        <div className="border-2 border-b-0 border-[#7dd3fc]/40 bg-[#0b2540]/95 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] font-mono text-sm text-[#dbeafe] backdrop-blur">
          <div className="mx-auto mb-4 h-1 w-10 bg-[#7dd3fc]/50" />

          <SectionTitle id="menu-time">Time</SectionTitle>
          <div role="radiogroup" aria-labelledby="menu-time" className="grid grid-cols-3 gap-2">
            <Option
              active={timeChoice === "auto"}
              onSelect={() => setTimeChoice("auto")}
              label={autoIsNight === null ? "Auto" : `Auto · ${autoIsNight ? "Night" : "Day"}`}
            />
            <Option active={timeChoice === "day"} onSelect={() => setTimeChoice("day")} label="Day" />
            <Option
              active={timeChoice === "night"}
              onSelect={() => setTimeChoice("night")}
              label="Night"
            />
          </div>

          <SectionTitle id="menu-theme" className="mt-5">
            Theme
          </SectionTitle>
          <div role="radiogroup" aria-labelledby="menu-theme" className="grid grid-cols-3 gap-2">
            <Option
              active={themeChoice === "auto"}
              onSelect={() => setThemeChoice("auto")}
              className="col-span-3"
              label={autoTheme ? `Auto · ${THEMES[autoTheme].label}` : "Auto"}
            />
            {THEME_IDS.map((id) => (
              <Option
                key={id}
                active={themeChoice === id}
                onSelect={() => setThemeChoice(id)}
                label={THEMES[id].label}
              />
            ))}
          </div>

          <ul className="mt-5 space-y-1.5 text-xs text-[#bfe6ff]/80">
            <li>
              <Key>Click</Key> feed the fish, or poke fish, crabs, bubbles, the chest, the clam
              and the castle
            </li>
            <li>
              <Key>Drag</Key> stir the water
            </li>
            <li>
              <Key>M</Key> or swipe up from the bottom to open this menu
            </li>
            <li>
              <Key>N</Key> switch day / night
            </li>
            <li>
              <Key>T</Key> switch theme
            </li>
            <li>
              <Key>Esc</Key> or swipe down to close it
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}

const optionClass = (active: boolean) =>
  "border-2 px-2 py-2 text-center text-xs transition-colors " +
  (active
    ? "border-[#7dd3fc] bg-[#7dd3fc] text-[#03091e]"
    : "border-[#7dd3fc]/40 hover:bg-white/5 focus-visible:bg-white/5");

function SectionTitle({
  id,
  className = "",
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <h2 id={id} className={`mb-3 text-xs tracking-[0.2em] text-[#7dd3fc] uppercase ${className}`}>
      {children}
    </h2>
  );
}

function Option({
  active,
  onSelect,
  label,
  className = "",
}: {
  active: boolean;
  onSelect: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={`${optionClass(active)} ${className}`}
    >
      {label}
    </button>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="mr-1.5 inline-block border border-[#7dd3fc]/40 px-1.5 py-px text-[10px] text-[#dbeafe]">
      {children}
    </kbd>
  );
}
