"use client";

import { useEffect } from "react";
import { saveRoundState } from "@/lib/storage/gameStorage";
import type { RoundCellKey } from "@/types/game";
import type { View } from "@/features/round/model/types";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";

type UseRoundPersistenceParams = {
  roundId: string;
  view: View;
  currentQuestionId: number | null;
  answeredCellKeys: RoundCellKey[];
  runtimeState: QuestionRuntimeState;
};

export default function useRoundPersistence({
  roundId,
  view,
  currentQuestionId,
  answeredCellKeys,
  runtimeState,
}: UseRoundPersistenceParams): void {
  useEffect(() => {
    saveRoundState(roundId, {
      roundId,
      view,
      currentQuestionId,
      answeredCellKeys,
      questionPhase: runtimeState.questionPhase,
      activeResponderId: runtimeState.activeResponderId,
      failedResponderIds: runtimeState.failedResponderIds,
      remainingSeconds: runtimeState.remainingSeconds,
      chooserPlayerId: runtimeState.chooserPlayerId,
    });
  }, [roundId, view, currentQuestionId, answeredCellKeys, runtimeState]);
}

