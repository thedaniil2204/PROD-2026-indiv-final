"use client";

import { useEffect } from "react";
import { savePlayers } from "@/lib/storage/gameStorage";
import type { UseRoundRuntimeEffectsParams } from "@/features/round/model/effects/runtimeEffects.types";

type Params = Pick<UseRoundRuntimeEffectsParams, "modelState">;

export default function useRoundPlayersAutosaveEffect({ modelState }: Params): void {
  const { isHydrated, players } = modelState;
  useEffect(() => {
    if (!isHydrated) return;
    savePlayers(players);
  }, [isHydrated, players]);
}
