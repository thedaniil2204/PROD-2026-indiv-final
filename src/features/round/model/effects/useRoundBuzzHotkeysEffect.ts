"use client";

import { useEffect } from "react";
import { canPlayerAnswer, moveToAnsweringState } from "@/features/round/model/roundStateMachine";
import { matchesPlayerKey } from "@/features/round/model/roundModelHelpers";
import type { UseRoundRuntimeEffectsParams } from "@/features/round/model/effects/runtimeEffects.types";

type Params = Pick<
  UseRoundRuntimeEffectsParams,
  | "view"
  | "questionPhase"
  | "players"
  | "failedResponderIds"
  | "runtimeState"
  | "setQuestionPhase"
  | "setActiveResponderId"
  | "setRemainingSeconds"
>;

export default function useRoundBuzzHotkeysEffect(params: Params): void {
  const {
    view,
    questionPhase,
    players,
    failedResponderIds,
    runtimeState,
    setQuestionPhase,
    setActiveResponderId,
    setRemainingSeconds,
  } = params;

  useEffect(() => {
    if (view !== "question") return;
    if (questionPhase !== "waiting_buzz") return;
    const onKeyDown = (event: KeyboardEvent) => {
      const responder = players.find(
        (player) => matchesPlayerKey(player.key, event) && canPlayerAnswer(player.id, failedResponderIds)
      );
      if (!responder) return;
      event.preventDefault();
      const answeringState = moveToAnsweringState(runtimeState, responder.id);
      setQuestionPhase(answeringState.questionPhase);
      setActiveResponderId(answeringState.activeResponderId);
      setRemainingSeconds(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    view,
    questionPhase,
    players,
    failedResponderIds,
    runtimeState,
    setQuestionPhase,
    setActiveResponderId,
    setRemainingSeconds,
  ]);
}
