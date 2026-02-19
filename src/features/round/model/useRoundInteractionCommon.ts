"use client";

import { useCallback } from "react";
import { moveToResolvedState } from "@/features/round/model/roundStateMachine";
import {
  createClosePatch,
  createResetSpecialPatch,
} from "@/features/round/model/machines/roundCoreMachine";
import { getCellKey } from "@/lib/game/generateRoundLayout";
import type { RoundQuestion } from "@/types/game";
import type { UseRoundInteractionHandlersParams } from "@/features/round/model/roundInteraction.types";

type UseRoundInteractionCommonResult = {
  resetSpecialState: () => void;
  getNextAuctionTurn: (currentPlayerId: string | null, passedIds: string[]) => string | null;
  closeCurrentQuestion: (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
  resolveAnswerWithDelay: (options: { isCorrect: boolean; onAfterDelay: () => void }) => void;
  handleBackToBoard: () => void;
};

export default function useRoundInteractionCommon(
  params: UseRoundInteractionHandlersParams
): UseRoundInteractionCommonResult {
  const closeDelayRef = params.closeDelayRef;

  const resetSpecialState = useCallback(() => {
    const specialState = createResetSpecialPatch();
    params.setSpecialLabel(specialState.specialLabel);
    params.setSpecialQuestion(specialState.specialQuestion);
    params.setSpecialAnswer(specialState.specialAnswer);
    params.setCatTargetPlayerId(specialState.catTargetPlayerId);
    params.setCatStake(specialState.catStake);
    params.setAuctionCurrentBid(specialState.auctionCurrentBid);
    params.setAuctionResponderId(specialState.auctionResponderId);
    params.setAuctionTurnPlayerId(specialState.auctionTurnPlayerId);
    params.setAuctionPassedPlayerIds(specialState.auctionPassedPlayerIds);
  }, [params]);

  const getNextAuctionTurn = useCallback(
    (currentPlayerId: string | null, passedIds: string[]) => {
      const activeIds = params.players
        .filter((player) => !passedIds.includes(player.id))
        .map((player) => player.id);
      if (activeIds.length === 0) return null;
      if (!currentPlayerId) return activeIds[0];
      const currentIndex = activeIds.indexOf(currentPlayerId);
      if (currentIndex === -1) return activeIds[0];
      return activeIds[(currentIndex + 1) % activeIds.length];
    },
    [params.players]
  );

  const closeCurrentQuestion = useCallback(
    (question: RoundQuestion, nextChooserPlayerId: string | null) => {
      const cellKey = getCellKey(question.topicId, question.points);
      params.setAnsweredCellKeys((prev) => (prev.includes(cellKey) ? prev : [...prev, cellKey]));
      const resolvedState = moveToResolvedState(params.runtimeState, nextChooserPlayerId);
      params.setQuestionPhase(resolvedState.questionPhase);
      params.setActiveResponderId(resolvedState.activeResponderId);
      params.setFailedResponderIds(resolvedState.failedResponderIds);
      params.setRemainingSeconds(resolvedState.remainingSeconds);
      params.setChooserPlayerId(resolvedState.chooserPlayerId);
      params.setAnswerFeedback(null);
      resetSpecialState();
      params.setCurrentQuestion(null);

      const closedState = createClosePatch(nextChooserPlayerId);
      params.setQuestionPhase(closedState.questionPhase);
      params.setActiveResponderId(closedState.activeResponderId);
      params.setFailedResponderIds(closedState.failedResponderIds);
      params.setRemainingSeconds(closedState.remainingSeconds);
      params.setView("board");
    },
    [params, resetSpecialState]
  );

  const resolveAnswerWithDelay = useCallback(
    (options: { isCorrect: boolean; onAfterDelay: () => void }) => {
      params.setQuestionPhase("resolved");
      params.setRemainingSeconds(null);
      params.setAnswerFeedback(options.isCorrect ? "correct" : "incorrect");
      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
      }
      closeDelayRef.current = window.setTimeout(() => {
        closeDelayRef.current = null;
        options.onAfterDelay();
      }, 1400);
    },
    [params, closeDelayRef]
  );

  const handleBackToBoard = useCallback(() => {
    if (closeDelayRef.current) {
      window.clearTimeout(closeDelayRef.current);
      closeDelayRef.current = null;
    }
    params.setCurrentQuestion(null);
    const closedState = createClosePatch(params.chooserPlayerId);
    params.setQuestionPhase(closedState.questionPhase);
    params.setActiveResponderId(closedState.activeResponderId);
    params.setFailedResponderIds(closedState.failedResponderIds);
    params.setRemainingSeconds(closedState.remainingSeconds);
    params.setAnswerFeedback(null);
    resetSpecialState();
    params.setView("board");
  }, [params, resetSpecialState, closeDelayRef]);

  return {
    resetSpecialState,
    getNextAuctionTurn,
    closeCurrentQuestion,
    resolveAnswerWithDelay,
    handleBackToBoard,
  };
}
