"use client";

import { useEffect } from "react";
import { saveRoundState } from "@/lib/storage/gameStorage";
import type { RoundCellKey } from "@/types/game";
import type { View } from "@/features/round/model/types";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";

type UseRoundPersistenceParams = {
  isHydrated: boolean;
  roundId: string;
  view: View;
  currentQuestionId: number | null;
  answeredCellKeys: RoundCellKey[];
  runtimeState: QuestionRuntimeState;
  specialState: {
    specialLabel: string | null;
    specialQuestion: string | null;
    specialAnswer: string | string[] | null;
    catTargetPlayerId: string | null;
    catStake: number | null;
    auctionCurrentBid: number | null;
    auctionResponderId: string | null;
    auctionTurnPlayerId: string | null;
    auctionPassedPlayerIds: string[];
    catInBagQuestionIds: number[];
    auctionQuestionIds: number[];
  };
};

export default function useRoundPersistence({
  isHydrated,
  roundId,
  view,
  currentQuestionId,
  answeredCellKeys,
  runtimeState,
  specialState,
}: UseRoundPersistenceParams): void {
  useEffect(() => {
    if (!isHydrated) return;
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
      specialLabel: specialState.specialLabel,
      specialQuestion: specialState.specialQuestion,
      specialAnswer: specialState.specialAnswer,
      catTargetPlayerId: specialState.catTargetPlayerId,
      catStake: specialState.catStake,
      auctionCurrentBid: specialState.auctionCurrentBid,
      auctionResponderId: specialState.auctionResponderId,
      auctionTurnPlayerId: specialState.auctionTurnPlayerId,
      auctionPassedPlayerIds: specialState.auctionPassedPlayerIds,
      catInBagQuestionIds: specialState.catInBagQuestionIds,
      auctionQuestionIds: specialState.auctionQuestionIds,
    });
  }, [isHydrated, roundId, view, currentQuestionId, answeredCellKeys, runtimeState, specialState]);
}

