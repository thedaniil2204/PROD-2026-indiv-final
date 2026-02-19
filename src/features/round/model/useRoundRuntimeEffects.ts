"use client";

import { useEffect } from "react";
import type { MutableRefObject, SetStateAction } from "react";
import { savePlayers } from "@/lib/storage/gameStorage";
import { canPlayerAnswer, moveToAnsweringState } from "@/features/round/model/roundStateMachine";
import { matchesPlayerKey } from "@/features/round/model/roundModelHelpers";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import type { QuestionPhase, RoundQuestion } from "@/types/game";
import type { RoundPlayer } from "@/features/round/model/types";
import type { View } from "@/features/round/model/types";

type UseRoundRuntimeEffectsParams = {
  isHydrated: boolean;
  players: RoundPlayer[];
  view: View;
  currentQuestion: RoundQuestion | null;
  questionPhase: QuestionPhase;
  remainingSeconds: number | null;
  chooserPlayerId: string | null;
  defaultChooserPlayerId: string | null;
  auctionTurnPlayerId: string | null;
  auctionResponderId: string | null;
  failedResponderIds: string[];
  runtimeState: QuestionRuntimeState;
  closeDelayRef: MutableRefObject<number | null>;
  setQuestionPhase: (value: SetStateAction<QuestionPhase>) => void;
  setActiveResponderId: (value: SetStateAction<string | null>) => void;
  setRemainingSeconds: (value: SetStateAction<number | null>) => void;
  closeCurrentQuestion: (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
};

export default function useRoundRuntimeEffects(params: UseRoundRuntimeEffectsParams): void {
  const {
    isHydrated,
    players,
    view,
    currentQuestion,
    questionPhase,
    remainingSeconds,
    chooserPlayerId,
    defaultChooserPlayerId,
    auctionTurnPlayerId,
    auctionResponderId,
    failedResponderIds,
    runtimeState,
    closeDelayRef,
    setQuestionPhase,
    setActiveResponderId,
    setRemainingSeconds,
    closeCurrentQuestion,
  } = params;

  useEffect(() => {
    if (!isHydrated) return;
    savePlayers(players);
  }, [isHydrated, players]);

  useEffect(() => {
    if (view !== "question") return;
    if (!currentQuestion || currentQuestion.type !== "auction") return;
    if (questionPhase !== "auction_bidding") return;
    if (auctionTurnPlayerId !== null || auctionResponderId !== null) return;
    const timeoutId = window.setTimeout(() => {
      closeCurrentQuestion(currentQuestion!, chooserPlayerId ?? defaultChooserPlayerId);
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
        closeCurrentQuestion(currentQuestion!, chooserPlayerId ?? defaultChooserPlayerId);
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

  useEffect(() => {
    const closeDelayId = closeDelayRef.current;
    return () => {
      if (closeDelayId) {
        window.clearTimeout(closeDelayId);
      }
    };
  }, [closeDelayRef]);
}
