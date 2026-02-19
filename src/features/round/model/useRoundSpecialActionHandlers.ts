"use client";

import { useCallback } from "react";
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
  const handleSelectCatTarget = useCallback(
    (playerId: string) => {
      if (params.questionPhase !== "cat_choose_target") return;
      params.setCatTargetPlayerId(playerId);
      params.setQuestionPhase("cat_choose_stake");
    },
    [params]
  );

  const handleSelectCatStake = useCallback(
    (stake: number) => {
      if (params.questionPhase !== "cat_choose_stake") return;
      if (!params.catTargetPlayerId) return;
      params.setCatStake(stake);
      params.setActiveResponderId(params.catTargetPlayerId);
      params.setQuestionPhase("cat_answering");
    },
    [params]
  );

  const handleAuctionPlaceBid = useCallback(
    (bid: number) => {
      if (!params.currentQuestion) return;
      if (params.questionPhase !== "auction_bidding") return;
      if (!params.auctionTurnPlayerId) return;

      const bidder = params.players.find((player) => player.id === params.auctionTurnPlayerId);
      if (!bidder) return;
      if (params.auctionPassedPlayerIds.includes(bidder.id)) return;

      const minimumBid = params.auctionResponderId
        ? (params.auctionCurrentBid ?? params.currentQuestion.points) + 1
        : params.currentQuestion.points;
      if (!Number.isFinite(bid) || bid < minimumBid || bid > bidder.score) return;

      const leader = params.players.find((player) => player.id === params.auctionResponderId);
      const isLeaderAllIn = Boolean(
        leader && params.auctionCurrentBid !== null && params.auctionCurrentBid === leader.score
      );
      if (isLeaderAllIn && bid !== bidder.score) return;

      params.setAuctionCurrentBid(bid);
      params.setAuctionResponderId(bidder.id);
      const nextTurn = getNextAuctionTurn(bidder.id, params.auctionPassedPlayerIds);
      if (!nextTurn || nextTurn === bidder.id) {
        params.setQuestionPhase("auction_answering");
        params.setActiveResponderId(bidder.id);
        return;
      }
      params.setAuctionTurnPlayerId(nextTurn);
    },
    [params, getNextAuctionTurn]
  );

  const handleAuctionPass = useCallback(() => {
    if (!params.currentQuestion) return;
    if (params.questionPhase !== "auction_bidding") return;
    if (!params.auctionTurnPlayerId) return;
    if (params.auctionPassedPlayerIds.includes(params.auctionTurnPlayerId)) return;

    const nextPassed = [...params.auctionPassedPlayerIds, params.auctionTurnPlayerId];
    params.setAuctionPassedPlayerIds(nextPassed);

    const remainingActiveIds = params.players
      .map((player) => player.id)
      .filter((id) => !nextPassed.includes(id));

    if (
      params.auctionResponderId &&
      remainingActiveIds.length <= 1 &&
      remainingActiveIds.includes(params.auctionResponderId)
    ) {
      params.setQuestionPhase("auction_answering");
      params.setActiveResponderId(params.auctionResponderId);
      params.setAuctionTurnPlayerId(null);
      return;
    }

    if (!params.auctionResponderId && remainingActiveIds.length === 1) {
      const winnerId = remainingActiveIds[0];
      params.setAuctionResponderId(winnerId);
      params.setAuctionCurrentBid(params.currentQuestion.points);
      params.setQuestionPhase("auction_answering");
      params.setActiveResponderId(winnerId);
      params.setAuctionTurnPlayerId(null);
      return;
    }

    if (!params.auctionResponderId && remainingActiveIds.length === 0) {
      closeCurrentQuestion(params.currentQuestion, params.chooserPlayerId ?? params.defaultChooserPlayerId);
      return;
    }

    const nextTurn = getNextAuctionTurn(params.auctionTurnPlayerId, nextPassed);
    params.setAuctionTurnPlayerId(nextTurn);
  }, [params, getNextAuctionTurn, closeCurrentQuestion]);

  return {
    handleSelectCatTarget,
    handleSelectCatStake,
    handleAuctionPlaceBid,
    handleAuctionPass,
  };
}
