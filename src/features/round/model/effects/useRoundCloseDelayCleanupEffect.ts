"use client";

import { useEffect } from "react";
import type { UseRoundRuntimeEffectsParams } from "@/features/round/model/effects/runtimeEffects.types";

type Params = Pick<UseRoundRuntimeEffectsParams, "closeDelayRef">;

export default function useRoundCloseDelayCleanupEffect({ closeDelayRef }: Params): void {
  useEffect(() => {
    const closeDelayId = closeDelayRef.current;
    return () => {
      if (closeDelayId) {
        window.clearTimeout(closeDelayId);
      }
    };
  }, [closeDelayRef]);
}
