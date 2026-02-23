"use client";

import { useCallback } from "react";
import { round1AuctionData, round1CatInBagData } from "@/lib/game/data/round1";
import { findQuestionByCell, getCellKey } from "@/lib/game/generateRoundLayout";
import { createOpenRegularPatch } from "@/features/round/model/machines/roundCoreMachine";
import { pickRandomCatItem, pickRandomSpecialItem } from "@/features/round/model/roundModelHelpers";
import type { UseRoundInteractionHandlersParams } from "@/features/round/model/roundInteraction.types";

type UseRoundCellClickHandlerParams = {
  params: UseRoundInteractionHandlersParams;
  resetSpecialState: () => void;
  getNextAuctionTurn: (currentPlayerId: string | null, passedIds: string[]) => string | null;
};

export default function useRoundCellClickHandler({
  params,
  resetSpecialState,
  getNextAuctionTurn,
}: UseRoundCellClickHandlerParams) {
  return useCallback(
    (topicId: number, points: number) => {
      const { actions, modelState } = params;
      const closeDelayRef = params.closeDelayRef;
      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
        closeDelayRef.current = null;
      }
      if (modelState.answeredCellKeys.includes(getCellKey(topicId, points))) return;
      const question = findQuestionByCell(params.roundTopics, topicId, points);
      if (!question) return;

      const activeChooserPlayerId = modelState.runtimeState.chooserPlayerId ?? params.defaultChooserPlayerId;
      const catInBagPool = params.catInBagPool ?? round1CatInBagData;
      const auctionPool = params.auctionPool ?? round1AuctionData;
      actions.setCurrentQuestion(question);
      resetSpecialState();

      if (question.type === "cat_in_bag") {
        const catItem = pickRandomCatItem(
          catInBagPool,
          params.roundTopics.map((topic) => topic.label)
        );
        actions.patchSpecialState({
          specialLabel: catItem?.label ?? "Кот в мешке",
          specialQuestion: catItem?.question ?? question.question,
          specialAnswer: catItem?.answer ?? question.answer,
        });
        actions.patchRuntimeState({
          questionPhase: "cat_choose_target",
          activeResponderId: null,
          failedResponderIds: [],
          remainingSeconds: null,
          chooserPlayerId: activeChooserPlayerId,
        });
      } else if (question.type === "auction") {
        const auctionItem = pickRandomSpecialItem(auctionPool);
        const initialBid = question.points;
        const initialPassed = modelState.players
          .filter((player) => player.score < initialBid)
          .map((player) => player.id);
        const nextTurnPlayerId = getNextAuctionTurn(activeChooserPlayerId, initialPassed);
        actions.patchSpecialState({
          specialLabel: auctionItem?.label ?? "Аукцион",
          specialQuestion: auctionItem?.question ?? question.question,
          specialAnswer: auctionItem?.answer ?? question.answer,
          auctionCurrentBid: initialBid,
          auctionPassedPlayerIds: initialPassed,
          auctionResponderId: null,
          auctionTurnPlayerId: nextTurnPlayerId,
        });
        actions.patchRuntimeState({
          questionPhase: "auction_bidding",
          activeResponderId: null,
          failedResponderIds: [],
          remainingSeconds: null,
          chooserPlayerId: activeChooserPlayerId,
        });
      } else {
        actions.patchRuntimeState(createOpenRegularPatch(activeChooserPlayerId));
      }

      actions.setAnswerFeedback(null);
      actions.setView("question");
    },
    [params, resetSpecialState, getNextAuctionTurn]
  );
}
