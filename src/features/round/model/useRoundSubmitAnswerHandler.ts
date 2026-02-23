"use client";

import { useCallback } from "react";
import {
  applyAuctionAnswer,
  applyCatAnswer,
  applyRegularAnswer,
} from "@/features/round/model/actions/submitAnswerAppliers";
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
      const { currentQuestion, specialState } = params.modelState;
      if (!currentQuestion) return;
      const expectedAnswer = specialState.specialAnswer ?? currentQuestion.answer;
      const handledByCat = applyCatAnswer(
        params,
        value,
        playerId,
        expectedAnswer,
        closeCurrentQuestion,
        resolveAnswerWithDelay
      );
      if (handledByCat) return;
      const handledByAuction = applyAuctionAnswer(
        params,
        value,
        playerId,
        expectedAnswer,
        closeCurrentQuestion,
        resolveAnswerWithDelay
      );
      if (handledByAuction) return;
      applyRegularAnswer(params, value, playerId, closeCurrentQuestion, resolveAnswerWithDelay);
    },
    [params, closeCurrentQuestion, resolveAnswerWithDelay]
  );
}
