"use client";

import { useEffect } from "react";
import { canPlayerAnswer, moveToAnsweringState } from "@/features/round/model/roundStateMachine";
import { matchesPlayerKey } from "@/features/round/model/roundModelHelpers";
import type { UseRoundRuntimeEffectsParams } from "@/features/round/model/effects/runtimeEffects.types";

type Params = Pick<
  UseRoundRuntimeEffectsParams,
  | "modelState"
  | "actions"
>;

export default function useRoundBuzzHotkeysEffect(params: Params): void {
  const { modelState, actions } = params;
  const { view, players, runtimeState } = modelState;
  const { questionPhase, failedResponderIds } = runtimeState;

  useEffect(() => {
    if (view !== "question") return;
    if (questionPhase !== "waiting_buzz") return;
    const onKeyDown = (event: KeyboardEvent) => {
      const responder = players.find(
        (player) => matchesPlayerKey(player.key, event) && canPlayerAnswer(player.id, failedResponderIds)
      );
      if (!responder) return;
      event.preventDefault();
      actions.patchRuntimeState({
        ...moveToAnsweringState(runtimeState, responder.id),
        remainingSeconds: null,
      });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    view,
    questionPhase,
    players,
    failedResponderIds,
    runtimeState,
    actions,
  ]);
}
