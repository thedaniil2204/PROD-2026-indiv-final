"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

const THEME_KEY = "tvgame:v1:theme";
const THEME_EVENT = "tvgame:theme-change";
const ThemeContext = createContext<ThemeContextValue | null>(null);

function readThemeSnapshot(): Theme {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(THEME_KEY);
  return stored === "light" ? "light" : "dark";
}

function subscribeTheme(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_KEY) onStoreChange();
  };
  const handleLocalChange = () => onStoreChange();
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_EVENT, handleLocalChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_EVENT, handleLocalChange);
  };
}

const SERVER_THEME: Theme = "dark";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, readThemeSnapshot, () => SERVER_THEME);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.theme = theme;
    (document.documentElement as HTMLElement).style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = () => {
    if (typeof window === "undefined") return;
    const next: Theme = readThemeSnapshot() === "light" ? "dark" : "light";
    window.localStorage.setItem(THEME_KEY, next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const value = useMemo(() => ({ theme, toggleTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
