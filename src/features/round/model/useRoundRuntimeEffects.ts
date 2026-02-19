"use client";

import useRoundBuzzHotkeysEffect from "@/features/round/model/effects/useRoundBuzzHotkeysEffect";
import useRoundCloseDelayCleanupEffect from "@/features/round/model/effects/useRoundCloseDelayCleanupEffect";
import useRoundPlayersAutosaveEffect from "@/features/round/model/effects/useRoundPlayersAutosaveEffect";
import useRoundQuestionTimerEffect from "@/features/round/model/effects/useRoundQuestionTimerEffect";
import type { UseRoundRuntimeEffectsParams } from "@/features/round/model/effects/runtimeEffects.types";

export default function useRoundRuntimeEffects(params: UseRoundRuntimeEffectsParams): void {
  useRoundPlayersAutosaveEffect({ isHydrated: params.isHydrated, players: params.players });
  useRoundQuestionTimerEffect(params);
  useRoundBuzzHotkeysEffect(params);
  useRoundCloseDelayCleanupEffect({ closeDelayRef: params.closeDelayRef });
}
