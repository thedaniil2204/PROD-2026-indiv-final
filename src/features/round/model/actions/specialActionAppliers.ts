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
  const next = reduceCatTargetSelection(params.modelState.runtimeState.questionPhase, playerId);
  if (!next) return;
  params.actions.patchSpecialState({ catTargetPlayerId: next.catTargetPlayerId });
  params.actions.patchRuntimeState({ questionPhase: next.nextPhase });
}

export function applyCatStakeAction(params: UseRoundInteractionHandlersParams, stake: number): void {
  const next = reduceCatStakeSelection(
    params.modelState.runtimeState.questionPhase,
    params.modelState.specialState.catTargetPlayerId,
    stake
  );
  if (!next) return;
  params.actions.patchSpecialState({ catStake: next.catStake });
  params.actions.patchRuntimeState({
    activeResponderId: next.activeResponderId,
    questionPhase: next.nextPhase,
  });
}

export function applyAuctionBidAction(
  params: UseRoundInteractionHandlersParams,
  bid: number,
  getNextAuctionTurn: GetNextAuctionTurn
): void {
  if (!params.modelState.currentQuestion) return;
  const next = reduceAuctionBid({
    questionPhase: params.modelState.runtimeState.questionPhase,
    currentQuestionPoints: params.modelState.currentQuestion.points,
    auctionTurnPlayerId: params.modelState.specialState.auctionTurnPlayerId,
    auctionResponderId: params.modelState.specialState.auctionResponderId,
    auctionCurrentBid: params.modelState.specialState.auctionCurrentBid,
    auctionPassedPlayerIds: params.modelState.specialState.auctionPassedPlayerIds,
    players: params.modelState.players,
    bid,
    getNextAuctionTurn,
  });
  if (!next || !next.responderId) return;
  params.actions.patchSpecialState({
    auctionCurrentBid: next.bid,
    auctionResponderId: next.responderId,
  });
  if (next.moveToAnswering) {
    params.actions.patchRuntimeState({
      questionPhase: "auction_answering",
      activeResponderId: next.responderId,
    });
    params.actions.patchSpecialState({ auctionTurnPlayerId: null });
    return;
  }
  params.actions.patchSpecialState({ auctionTurnPlayerId: next.nextTurn ?? null });
}

export function applyAuctionPassAction(
  params: UseRoundInteractionHandlersParams,
  getNextAuctionTurn: GetNextAuctionTurn,
  closeCurrentQuestion: CloseCurrentQuestion
): void {
  if (!params.modelState.currentQuestion) return;
  const next = reduceAuctionPass({
    questionPhase: params.modelState.runtimeState.questionPhase,
    currentQuestionPoints: params.modelState.currentQuestion.points,
    auctionTurnPlayerId: params.modelState.specialState.auctionTurnPlayerId,
    auctionResponderId: params.modelState.specialState.auctionResponderId,
    auctionCurrentBid: params.modelState.specialState.auctionCurrentBid,
    auctionPassedPlayerIds: params.modelState.specialState.auctionPassedPlayerIds,
    players: params.modelState.players,
    getNextAuctionTurn,
  });
  if (!next) return;
  params.actions.patchSpecialState({ auctionPassedPlayerIds: next.nextPassed });
  if (next.type === "answering_existing") {
    params.actions.patchRuntimeState({
      questionPhase: "auction_answering",
      activeResponderId: next.responderId,
    });
    params.actions.patchSpecialState({ auctionTurnPlayerId: null });
    return;
  }
  if (next.type === "answering_single") {
    params.actions.patchSpecialState({
      auctionResponderId: next.responderId,
      auctionCurrentBid: next.bid,
      auctionTurnPlayerId: null,
    });
    params.actions.patchRuntimeState({
      questionPhase: "auction_answering",
      activeResponderId: next.responderId,
    });
    return;
  }
  if (next.type === "close") {
    closeCurrentQuestion(
      params.modelState.currentQuestion,
      params.modelState.runtimeState.chooserPlayerId ?? params.defaultChooserPlayerId
    );
    return;
  }
  params.actions.patchSpecialState({ auctionTurnPlayerId: next.nextTurn ?? null });
}
