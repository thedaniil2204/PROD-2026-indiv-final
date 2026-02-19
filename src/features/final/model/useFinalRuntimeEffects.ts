"use client";

import { useEffect } from "react";

type UseFinalRuntimeEffectsParams = {
  phase: "stake_intro" | "stake_turn" | "answer_ready" | "answering" | "reveal" | "result";
  remainingSeconds: number | null;
  onTick: () => void;
  onTimeout: () => void;
};

export default function useFinalRuntimeEffects({
  phase,
  remainingSeconds,
  onTick,
  onTimeout,
}: UseFinalRuntimeEffectsParams): void {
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
