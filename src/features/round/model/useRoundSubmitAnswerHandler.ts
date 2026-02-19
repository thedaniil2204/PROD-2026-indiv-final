"use client";

import { useCallback } from "react";
import {
  canPlayerAnswer,
  getScoreDelta,
  moveToAnsweringState,
  moveToWaitingBuzzState,
  normalizeAnswer,
} from "@/features/round/model/roundStateMachine";
import type { RoundQuestion } from "@/types/game";
import type { UseRoundInteractionHandlersParams } from "@/features/round/model/roundInteraction.types";

type UseRoundSubmitAnswerHandlerParams = {
  params: UseRoundInteractionHandlersParams;
  closeCurrentQuestion: (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
  resolveAnswerWithDelay: (options: { isCorrect: boolean; onAfterDelay: () => void }) => void;
};

export default function useRoundSubmitAnswerHandler({
  params,
  closeCurrentQuestion,
  resolveAnswerWithDelay,
}: UseRoundSubmitAnswerHandlerParams) {
  return useCallback(
    (value: string, playerId: string) => {
      if (!params.currentQuestion) return;
      if (!params.activeResponderId || playerId !== params.activeResponderId) return;
      const expectedAnswer = params.specialAnswer ?? params.currentQuestion.answer;
      const isCorrect = normalizeAnswer(value) === normalizeAnswer(expectedAnswer);

      if (params.questionPhase === "cat_answering") {
        if (!params.catStake || !params.catTargetPlayerId) return;
        const delta = isCorrect ? params.catStake : -params.catStake;
        params.setPlayers((prev) =>
          prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
        );
        resolveAnswerWithDelay({
          isCorrect,
          onAfterDelay: () => closeCurrentQuestion(params.currentQuestion!, params.catTargetPlayerId!),
        });
        return;
      }

      if (params.questionPhase === "auction_answering") {
        if (!params.auctionCurrentBid || !params.auctionResponderId) return;
        const delta = isCorrect ? params.auctionCurrentBid : -params.auctionCurrentBid;
        params.setPlayers((prev) =>
          prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
        );
        resolveAnswerWithDelay({
          isCorrect,
          onAfterDelay: () => closeCurrentQuestion(params.currentQuestion!, params.auctionResponderId!),
        });
        return;
      }

      if (params.questionPhase !== "answering") return;
      if (!canPlayerAnswer(playerId, params.failedResponderIds)) return;

      const answeringState = moveToAnsweringState(params.runtimeState, playerId);
      params.setQuestionPhase(answeringState.questionPhase);
      const delta = getScoreDelta(params.currentQuestion, value);
      params.setActiveResponderId(answeringState.activeResponderId);
      params.setPlayers((prev) =>
        prev.map((player) => (player.id === playerId ? { ...player, score: player.score + delta } : player))
      );
      if (!isCorrect) {
        params.setFailedResponderIds((prev) => (prev.includes(playerId) ? prev : [...prev, playerId]));
      }

      const nextFailedResponderIds = params.failedResponderIds.includes(playerId)
        ? params.failedResponderIds
        : [...params.failedResponderIds, playerId];

      resolveAnswerWithDelay({
        isCorrect,
        onAfterDelay: () => {
          if (isCorrect) {
            closeCurrentQuestion(params.currentQuestion!, playerId);
            return;
          }

          const hasPlayersWithAttempts = params.players.some((player) =>
            canPlayerAnswer(player.id, nextFailedResponderIds)
          );
          if (!hasPlayersWithAttempts) {
            closeCurrentQuestion(params.currentQuestion!, params.chooserPlayerId ?? params.defaultChooserPlayerId);
            return;
          }

          const waitingState = moveToWaitingBuzzState(params.runtimeState, nextFailedResponderIds);
          params.setQuestionPhase(waitingState.questionPhase);
          params.setActiveResponderId(waitingState.activeResponderId);
          params.setFailedResponderIds(waitingState.failedResponderIds);
          params.setRemainingSeconds(waitingState.remainingSeconds);
          params.setAnswerFeedback(null);
        },
      });
    },
    [params, closeCurrentQuestion, resolveAnswerWithDelay]
  );
}
