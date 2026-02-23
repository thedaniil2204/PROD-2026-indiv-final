"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

type DevModeContextValue = {
  isDevMode: boolean;
  toggleDevMode: () => void;
};

const DEV_MODE_KEY = "tvgame:v1:dev-mode";
const DEV_MODE_EVENT = "tvgame:dev-mode-change";
const DevModeContext = createContext<DevModeContextValue | null>(null);

function readDevModeSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(DEV_MODE_KEY) === "1";
}

function subscribeDevMode(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === DEV_MODE_KEY) onStoreChange();
  };
  const handleLocalChange = () => onStoreChange();
  window.addEventListener("storage", handleStorage);
  window.addEventListener(DEV_MODE_EVENT, handleLocalChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(DEV_MODE_EVENT, handleLocalChange);
  };
}

export function DevModeProvider({ children }: { children: React.ReactNode }) {
  const isDevMode = useSyncExternalStore(subscribeDevMode, readDevModeSnapshot, () => false);

  const toggleDevMode = () => {
    if (typeof window === "undefined") return;
    const next = !readDevModeSnapshot();
    window.localStorage.setItem(DEV_MODE_KEY, next ? "1" : "0");
    window.dispatchEvent(new Event(DEV_MODE_EVENT));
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
