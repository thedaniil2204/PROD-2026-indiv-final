"use client";

import { useEffect } from "react";
import { savePlayers } from "@/lib/storage/gameStorage";
import type { UseRoundRuntimeEffectsParams } from "@/features/round/model/effects/runtimeEffects.types";

type Params = Pick<UseRoundRuntimeEffectsParams, "isHydrated" | "players">;

export default function useRoundPlayersAutosaveEffect({ isHydrated, players }: Params): void {
  useEffect(() => {
    if (!isHydrated) return;
    savePlayers(players);
  }, [isHydrated, players]);
}
