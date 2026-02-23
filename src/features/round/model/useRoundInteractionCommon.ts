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
  const { actions } = params;

  const resetSpecialState = useCallback(() => {
    actions.patchSpecialState(createResetSpecialPatch());
  }, [actions]);

  const getNextAuctionTurn = useCallback(
    (currentPlayerId: string | null, passedIds: string[]) => {
      const activeIds = params.modelState.players
        .filter((player) => !passedIds.includes(player.id))
        .map((player) => player.id);
      if (activeIds.length === 0) return null;
      if (!currentPlayerId) return activeIds[0];
      const currentIndex = activeIds.indexOf(currentPlayerId);
      if (currentIndex === -1) return activeIds[0];
      return activeIds[(currentIndex + 1) % activeIds.length];
    },
    [params.modelState.players]
  );

  const closeCurrentQuestion = useCallback(
    (question: RoundQuestion, nextChooserPlayerId: string | null) => {
      const cellKey = getCellKey(question.topicId, question.points);
      actions.setAnsweredCellKeys((prev) => (prev.includes(cellKey) ? prev : [...prev, cellKey]));
      actions.patchRuntimeState(moveToResolvedState(params.modelState.runtimeState, nextChooserPlayerId));
      actions.setAnswerFeedback(null);
      resetSpecialState();
      actions.setCurrentQuestion(null);

      actions.patchRuntimeState(createClosePatch(nextChooserPlayerId));
      actions.setView("board");
    },
    [actions, params.modelState.runtimeState, resetSpecialState]
  );

  const resolveAnswerWithDelay = useCallback(
    (options: { isCorrect: boolean; onAfterDelay: () => void }) => {
      actions.patchRuntimeState({ questionPhase: "resolved", remainingSeconds: null });
      actions.setAnswerFeedback(options.isCorrect ? "correct" : "incorrect");
      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
      }
      closeDelayRef.current = window.setTimeout(() => {
        closeDelayRef.current = null;
        options.onAfterDelay();
      }, 1400);
    },
    [actions, closeDelayRef]
  );

  const handleBackToBoard = useCallback(() => {
    if (closeDelayRef.current) {
      window.clearTimeout(closeDelayRef.current);
      closeDelayRef.current = null;
    }
    actions.setCurrentQuestion(null);
    actions.patchRuntimeState(createClosePatch(params.modelState.runtimeState.chooserPlayerId));
    actions.setAnswerFeedback(null);
    resetSpecialState();
    actions.setView("board");
  }, [actions, params.modelState.runtimeState.chooserPlayerId, resetSpecialState, closeDelayRef]);

  return {
    resetSpecialState,
    getNextAuctionTurn,
    closeCurrentQuestion,
    resolveAnswerWithDelay,
    handleBackToBoard,
  };
}
