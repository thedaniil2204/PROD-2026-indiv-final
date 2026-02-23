"use client";

import { useEffect } from "react";
import type { FinalStoredState } from "@/lib/storage/finalStorage";

type UseFinalRuntimeEffectsParams = {
  modelState: FinalStoredState;
  onTick: () => void;
  onTimeout: () => void;
};

export default function useFinalRuntimeEffects({
  modelState,
  onTick,
  onTimeout,
}: UseFinalRuntimeEffectsParams): void {
  const { phase, remainingSeconds } = modelState;

  useEffect(() => {
    if (phase !== "answering") return;
    if (remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      const timeoutId = window.setTimeout(onTimeout, 0);
      return () => window.clearTimeout(timeoutId);
    }
    const timerId = window.setTimeout(onTick, 1000);
    return () => window.clearTimeout(timerId);
  }, [phase, remainingSeconds, onTick, onTimeout]);
}
