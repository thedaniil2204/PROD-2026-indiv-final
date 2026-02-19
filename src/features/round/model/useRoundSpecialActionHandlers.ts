"use client";

import { useCallback } from "react";
import {
  applyAuctionBidAction,
  applyAuctionPassAction,
  applyCatStakeAction,
  applyCatTargetAction,
} from "@/features/round/model/actions/specialActionAppliers";
import type { UseRoundInteractionHandlersParams } from "@/features/round/model/roundInteraction.types";
import type { RoundQuestion } from "@/types/game";

type UseRoundSpecialActionHandlersParams = {
  params: UseRoundInteractionHandlersParams;
  getNextAuctionTurn: (currentPlayerId: string | null, passedIds: string[]) => string | null;
  closeCurrentQuestion: (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
};

type UseRoundSpecialActionHandlersResult = {
  handleSelectCatTarget: (playerId: string) => void;
  handleSelectCatStake: (stake: number) => void;
  handleAuctionPlaceBid: (bid: number) => void;
  handleAuctionPass: () => void;
};

export default function useRoundSpecialActionHandlers({
  params,
  getNextAuctionTurn,
  closeCurrentQuestion,
}: UseRoundSpecialActionHandlersParams): UseRoundSpecialActionHandlersResult {
  const handleSelectCatTarget = useCallback((playerId: string) => {
    applyCatTargetAction(params, playerId);
  }, [params]);

  const handleSelectCatStake = useCallback((stake: number) => {
    applyCatStakeAction(params, stake);
  }, [params]);

  const handleAuctionPlaceBid = useCallback((bid: number) => {
    applyAuctionBidAction(params, bid, getNextAuctionTurn);
  }, [params, getNextAuctionTurn]);

  const handleAuctionPass = useCallback(() => {
    applyAuctionPassAction(params, getNextAuctionTurn, closeCurrentQuestion);
  }, [params, getNextAuctionTurn, closeCurrentQuestion]);

  return {
    handleSelectCatTarget,
    handleSelectCatStake,
    handleAuctionPlaceBid,
    handleAuctionPass,
  };
}
