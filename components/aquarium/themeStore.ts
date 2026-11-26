import { useSyncExternalStore } from "react";
import {
  THEME_IDS,
  isThemeChoice,
  resolveTheme,
  type ThemeChoice,
  type ThemeId,
} from "./themes";

// The chosen theme is a per-viewer preference, remembered in localStorage.
const KEY = "aquarium-theme";
const CHOICES: ThemeChoice[] = ["auto", ...THEME_IDS];

let current: ThemeChoice = "auto";
let loaded = false;
const listeners = new Set<() => void>();

function get(): ThemeChoice {
  if (!loaded) {
    loaded = true;
    try {
      const saved = localStorage.getItem(KEY);
      if (isThemeChoice(saved)) current = saved;
    } catch {
      // Storage unavailable (private mode, blocked): fall back to auto.
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setThemeChoice(choice: ThemeChoice) {
  current = choice;
  loaded = true;
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Not persisted; still applies for this visit.
  }
  listeners.forEach((l) => l());
}

export function cycleThemeChoice() {
  setThemeChoice(CHOICES[(CHOICES.indexOf(get()) + 1) % CHOICES.length]);
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, get, () => "auto");
}

const noSubscribe = () => () => {};

/** The theme "auto" picks for today; null during server rendering. */
export function useAutoTheme(): ThemeId | null {
  return useSyncExternalStore(noSubscribe, () => resolveTheme("auto"), () => null);
}
