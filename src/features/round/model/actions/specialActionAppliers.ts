import {
  reduceCatStakeSelection,
  reduceCatTargetSelection,
} from "@/features/round/model/machines/catInBagMachine";
import { reduceAuctionBid, reduceAuctionPass } from "@/features/round/model/machines/auctionMachine";
import type { UseRoundInteractionHandlersParams } from "@/features/round/model/roundInteraction.types";
import type { RoundQuestion } from "@/types/game";

type GetNextAuctionTurn = (currentPlayerId: string | null, passedIds: string[]) => string | null;
type CloseCurrentQuestion = (question: RoundQuestion, nextChooserPlayerId: string | null) => void;

export function applyCatTargetAction(params: UseRoundInteractionHandlersParams, playerId: string): void {
  const next = reduceCatTargetSelection(params.questionPhase, playerId);
  if (!next) return;
  params.setCatTargetPlayerId(next.catTargetPlayerId);
  params.setQuestionPhase(next.nextPhase);
}

export function applyCatStakeAction(params: UseRoundInteractionHandlersParams, stake: number): void {
  const next = reduceCatStakeSelection(params.questionPhase, params.catTargetPlayerId, stake);
  if (!next) return;
  params.setCatStake(next.catStake);
  params.setActiveResponderId(next.activeResponderId);
  params.setQuestionPhase(next.nextPhase);
}

export function applyAuctionBidAction(
  params: UseRoundInteractionHandlersParams,
  bid: number,
  getNextAuctionTurn: GetNextAuctionTurn
): void {
  if (!params.currentQuestion) return;
  const next = reduceAuctionBid({
    questionPhase: params.questionPhase,
    currentQuestionPoints: params.currentQuestion.points,
    auctionTurnPlayerId: params.auctionTurnPlayerId,
    auctionResponderId: params.auctionResponderId,
    auctionCurrentBid: params.auctionCurrentBid,
    auctionPassedPlayerIds: params.auctionPassedPlayerIds,
    players: params.players,
    bid,
    getNextAuctionTurn,
  });
  if (!next || !next.responderId) return;
  params.setAuctionCurrentBid(next.bid);
  params.setAuctionResponderId(next.responderId);
  if (next.moveToAnswering) {
    params.setQuestionPhase("auction_answering");
    params.setActiveResponderId(next.responderId);
    params.setAuctionTurnPlayerId(null);
    return;
  }
  params.setAuctionTurnPlayerId(next.nextTurn ?? null);
}

export function applyAuctionPassAction(
  params: UseRoundInteractionHandlersParams,
  getNextAuctionTurn: GetNextAuctionTurn,
  closeCurrentQuestion: CloseCurrentQuestion
): void {
  if (!params.currentQuestion) return;
  const next = reduceAuctionPass({
    questionPhase: params.questionPhase,
    currentQuestionPoints: params.currentQuestion.points,
    auctionTurnPlayerId: params.auctionTurnPlayerId,
    auctionResponderId: params.auctionResponderId,
    auctionCurrentBid: params.auctionCurrentBid,
    auctionPassedPlayerIds: params.auctionPassedPlayerIds,
    players: params.players,
    getNextAuctionTurn,
  });
  if (!next) return;
  params.setAuctionPassedPlayerIds(next.nextPassed);
  if (next.type === "answering_existing") {
    params.setQuestionPhase("auction_answering");
    params.setActiveResponderId(next.responderId);
    params.setAuctionTurnPlayerId(null);
    return;
  }
  if (next.type === "answering_single") {
    params.setAuctionResponderId(next.responderId);
    params.setAuctionCurrentBid(next.bid);
    params.setQuestionPhase("auction_answering");
    params.setActiveResponderId(next.responderId);
    params.setAuctionTurnPlayerId(null);
    return;
  }
  if (next.type === "close") {
    closeCurrentQuestion(params.currentQuestion, params.chooserPlayerId ?? params.defaultChooserPlayerId);
    return;
  }
  params.setAuctionTurnPlayerId(next.nextTurn ?? null);
}
