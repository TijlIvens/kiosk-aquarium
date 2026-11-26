import { useSyncExternalStore } from "react";
import { darknessAt } from "./sky";
import { THEME_IDS, resolveTheme, type ThemeChoice, type ThemeId } from "./themes";

// Per-viewer preferences, remembered in localStorage.

export type TimeChoice = "auto" | "day" | "night";

function persisted<T extends string>(key: string, choices: readonly T[], fallback: T) {
  let current = fallback;
  let loaded = false;
  const listeners = new Set<() => void>();

  const get = (): T => {
    if (!loaded) {
      loaded = true;
      try {
        const saved = localStorage.getItem(key);
        if (saved && (choices as readonly string[]).includes(saved)) current = saved as T;
      } catch {
        // Storage unavailable (private mode, blocked): use the fallback.
      }
    }
    return current;
  };

  const set = (value: T) => {
    current = value;
    loaded = true;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Not persisted; still applies for this visit.
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const cycle = () => set(choices[(choices.indexOf(get()) + 1) % choices.length]);

  return { get, set, subscribe, cycle, fallback };
}

const theme = persisted<ThemeChoice>("aquarium-theme", ["auto", ...THEME_IDS], "auto");
const time = persisted<TimeChoice>("aquarium-time", ["auto", "day", "night"], "auto");

export const getThemeChoice = theme.get;
export const setThemeChoice = theme.set;
export const cycleThemeChoice = theme.cycle;
export const getTimeChoice = time.get;
export const setTimeChoice = time.set;
export const cycleTimeChoice = time.cycle;

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(theme.subscribe, theme.get, () => theme.fallback);
}

export function useTimeChoice(): TimeChoice {
  return useSyncExternalStore(time.subscribe, time.get, () => time.fallback);
}

// "Auto" depends on the current date and time, which is only read in the
// browser; these return null while server rendering.

const everyMinute = (listener: () => void) => {
  const id = setInterval(listener, 60_000);
  return () => clearInterval(id);
};

/** The theme "auto" picks for today. */
export function useAutoTheme(): ThemeId | null {
  return useSyncExternalStore(everyMinute, () => resolveTheme("auto"), () => null);
}

/** Whether "auto" is currently (mostly) night. */
export function useAutoIsNight(): boolean | null {
  return useSyncExternalStore(everyMinute, () => darknessAt(new Date()) >= 0.5, () => null);
}
