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
      const closeDelayRef = params.closeDelayRef;
      if (closeDelayRef.current) {
        window.clearTimeout(closeDelayRef.current);
        closeDelayRef.current = null;
      }
      if (params.answeredCellKeys.includes(getCellKey(topicId, points))) return;
      const question = findQuestionByCell(params.roundTopics, topicId, points);
      if (!question) return;

      const activeChooserPlayerId = params.chooserPlayerId ?? params.defaultChooserPlayerId;
      const catInBagPool = params.catInBagPool ?? round1CatInBagData;
      const auctionPool = params.auctionPool ?? round1AuctionData;
      params.setCurrentQuestion(question);
      resetSpecialState();

      if (question.type === "cat_in_bag") {
        const catItem = pickRandomCatItem(
          catInBagPool,
          params.roundTopics.map((topic) => topic.label)
        );
        params.setSpecialLabel(catItem?.label ?? "Кот в мешке");
        params.setSpecialQuestion(catItem?.question ?? question.question);
        params.setSpecialAnswer(catItem?.answer ?? question.answer);
        params.setQuestionPhase("cat_choose_target");
        params.setActiveResponderId(null);
        params.setFailedResponderIds([]);
        params.setRemainingSeconds(null);
        params.setChooserPlayerId(activeChooserPlayerId);
      } else if (question.type === "auction") {
        const auctionItem = pickRandomSpecialItem(auctionPool);
        params.setSpecialLabel(auctionItem?.label ?? "Аукцион");
        params.setSpecialQuestion(auctionItem?.question ?? question.question);
        params.setSpecialAnswer(auctionItem?.answer ?? question.answer);
        const initialBid = question.points;
        const initialPassed = params.players
          .filter((player) => player.score < initialBid)
          .map((player) => player.id);
        const nextTurnPlayerId = getNextAuctionTurn(activeChooserPlayerId, initialPassed);
        params.setAuctionCurrentBid(initialBid);
        params.setAuctionPassedPlayerIds(initialPassed);
        params.setAuctionResponderId(null);
        params.setAuctionTurnPlayerId(nextTurnPlayerId);
        params.setQuestionPhase("auction_bidding");
        params.setActiveResponderId(null);
        params.setFailedResponderIds([]);
        params.setRemainingSeconds(null);
        params.setChooserPlayerId(activeChooserPlayerId);
      } else {
        const openedState = createOpenRegularPatch(activeChooserPlayerId);
        params.setQuestionPhase(openedState.questionPhase);
        params.setActiveResponderId(openedState.activeResponderId);
        params.setFailedResponderIds(openedState.failedResponderIds);
        params.setRemainingSeconds(openedState.remainingSeconds);
        params.setChooserPlayerId(openedState.chooserPlayerId);
      }

      params.setAnswerFeedback(null);
      params.setView("question");
    },
    [params, resetSpecialState, getNextAuctionTurn]
  );
}
