"use client";

import { useMemo, useRef } from "react";
import { round1Data } from "@/lib/game/data/round1";
import { round2AuctionData, round2CatInBagData, round2Data } from "@/lib/game/data/round2";
import { generateRoundLayout, isRoundDataValid } from "@/lib/game/generateRoundLayout";
import { INITIAL_QUESTION_RUNTIME_STATE } from "@/features/round/model/roundStateMachine";
import useRoundInitialization from "@/features/round/model/useRoundInitialization";
import useRoundInteractionHandlers from "@/features/round/model/useRoundInteractionHandlers";
import useRoundModelState from "@/features/round/model/useRoundModelState";
import useRoundPersistence from "@/features/round/model/useRoundPersistence";
import useRoundRuntimeEffects from "@/features/round/model/useRoundRuntimeEffects";

export default function useRoundPageModel(roundId: string) {
  const closeDelayRef = useRef<number | null>(null);
  const roundSource = roundId === "2" ? round2Data : round1Data;
  const isSecondRound = roundId === "2";
  const specialPools = isSecondRound ? { catInBag: round2CatInBagData, auction: round2AuctionData } : null;
  const baseRound = useMemo(() => generateRoundLayout(roundSource), [roundSource]);
  const { modelState, actions, defaultChooserPlayerId } = useRoundModelState(baseRound.topics);
  const { topics, players, currentQuestion, runtimeState, specialState } = modelState;
  const { questionPhase, activeResponderId, failedResponderIds, remainingSeconds, chooserPlayerId } = runtimeState;
  const {
    specialLabel,
    specialQuestion,
    specialAnswer,
    catTargetPlayerId,
    catStake,
    auctionCurrentBid,
    auctionResponderId,
    auctionTurnPlayerId,
  } = specialState;
  const round = useMemo(() => ({ ...baseRound, topics }), [baseRound, topics]);
  const isRoundValid = useMemo(() => isRoundDataValid(round), [round]);

  useRoundInitialization({
    roundId,
    baseTopics: baseRound.topics,
    actions,
  });

  const interaction = useRoundInteractionHandlers({
    roundTopics: round.topics,
    roundId,
    catInBagPool: specialPools?.catInBag ?? null,
    auctionPool: specialPools?.auction ?? null,
    defaultChooserPlayerId,
    modelState,
    actions,
    closeDelayRef,
  });

  useRoundRuntimeEffects({
    modelState,
    defaultChooserPlayerId,
    actions,
    closeDelayRef,
    closeCurrentQuestion: interaction.closeCurrentQuestion,
  });

  useRoundPersistence({
    isHydrated: modelState.isHydrated,
    roundId,
    view: modelState.view,
    currentQuestionId: currentQuestion?.id ?? null,
    answeredCellKeys: modelState.answeredCellKeys,
    runtimeState: runtimeState ?? INITIAL_QUESTION_RUNTIME_STATE,
    specialState,
  });

  const catStakeOptions = isSecondRound ? [200, 1000] : [100, 500];
  const auctionMinimumBid = currentQuestion?.points ?? 0;
  const auctionTurnPlayer = players.find((player) => player.id === auctionTurnPlayerId) ?? null;

  return {
    round, isRoundValid, view: modelState.view, currentQuestion, players, answeredCellKeys: modelState.answeredCellKeys,
    handleCellClick: interaction.handleCellClick, handleBackToBoard: interaction.handleBackToBoard,
    handleSubmitAnswer: interaction.handleSubmitAnswer, questionPhase, activeResponderId,
    failedResponderIds, chooserPlayerId,
    remainingSeconds, answerFeedback: modelState.answerFeedback, specialLabel,
    specialQuestion, specialAnswer,
    catTargetPlayerId, catStake,
    catStakeOptions,
    auctionCurrentBid, auctionResponderId, auctionTurnPlayerId,
    auctionMinimumBid,
    auctionTurnPlayerMaxBid: auctionTurnPlayer?.score ?? null,
    handleSelectCatTarget: interaction.handleSelectCatTarget,
    handleSelectCatStake: interaction.handleSelectCatStake,
    handleAuctionPlaceBid: interaction.handleAuctionPlaceBid,
    handleAuctionPass: interaction.handleAuctionPass,
    devSetPlayerScore: (playerId: string, score: number) => {
      if (!Number.isFinite(score)) return;
      actions.setPlayers((prev) =>
        prev.map((player) => (player.id === playerId ? { ...player, score: Math.trunc(score) } : player))
      );
    },
    devSetView: (nextView: "board" | "question") => {
      if (nextView === "question" && !currentQuestion) return;
      actions.setView(nextView);
    },
  };
}

