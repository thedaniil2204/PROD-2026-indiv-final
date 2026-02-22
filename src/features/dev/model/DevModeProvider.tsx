"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type DevModeContextValue = {
  isDevMode: boolean;
  toggleDevMode: () => void;
};

const DEV_MODE_KEY = "tvgame:v1:dev-mode";
const DevModeContext = createContext<DevModeContextValue | null>(null);

export function DevModeProvider({ children }: { children: React.ReactNode }) {
  const [isDevMode, setIsDevMode] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsDevMode(window.localStorage.getItem(DEV_MODE_KEY) === "1");
  }, []);

  const toggleDevMode = () => {
    setIsDevMode((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(DEV_MODE_KEY, next ? "1" : "0");
      }
      return next;
    });
  };

  const value = useMemo(() => ({ isDevMode, toggleDevMode }), [isDevMode]);
  return <DevModeContext.Provider value={value}>{children}</DevModeContext.Provider>;
}

export function useDevMode(): DevModeContextValue {
  const context = useContext(DevModeContext);
  if (!context) {
    throw new Error("useDevMode must be used within DevModeProvider");
  }
  return context;
}
