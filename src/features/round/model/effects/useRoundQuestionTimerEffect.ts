"use client";

import { useEffect } from "react";
import type { UseRoundRuntimeEffectsParams } from "@/features/round/model/effects/runtimeEffects.types";

type Params = Pick<
  UseRoundRuntimeEffectsParams,
  | "view"
  | "currentQuestion"
  | "questionPhase"
  | "remainingSeconds"
  | "chooserPlayerId"
  | "defaultChooserPlayerId"
  | "auctionTurnPlayerId"
  | "auctionResponderId"
  | "closeCurrentQuestion"
  | "setRemainingSeconds"
>;

export default function useRoundQuestionTimerEffect(params: Params): void {
  const {
    view,
    currentQuestion,
    questionPhase,
    remainingSeconds,
    chooserPlayerId,
    defaultChooserPlayerId,
    auctionTurnPlayerId,
    auctionResponderId,
    closeCurrentQuestion,
    setRemainingSeconds,
  } = params;

  useEffect(() => {
    if (view !== "question") return;
    if (!currentQuestion || currentQuestion.type !== "auction") return;
    if (questionPhase !== "auction_bidding") return;
    if (auctionTurnPlayerId !== null || auctionResponderId !== null) return;
    const timeoutId = window.setTimeout(() => {
      closeCurrentQuestion(currentQuestion, chooserPlayerId ?? defaultChooserPlayerId);
    }, 3500);
    return () => window.clearTimeout(timeoutId);
  }, [
    view,
    currentQuestion,
    questionPhase,
    auctionTurnPlayerId,
    auctionResponderId,
    closeCurrentQuestion,
    chooserPlayerId,
    defaultChooserPlayerId,
  ]);

  useEffect(() => {
    if (view !== "question") return;
    if (!currentQuestion) return;
    if (questionPhase !== "waiting_buzz") return;
    if (remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      const timeoutId = window.setTimeout(() => {
        closeCurrentQuestion(currentQuestion, chooserPlayerId ?? defaultChooserPlayerId);
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
    const timer = window.setTimeout(() => {
      setRemainingSeconds((prev) => (prev === null ? null : Math.max(prev - 1, 0)));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [
    view,
    currentQuestion,
    questionPhase,
    remainingSeconds,
    closeCurrentQuestion,
    chooserPlayerId,
    defaultChooserPlayerId,
    setRemainingSeconds,
  ]);
}
