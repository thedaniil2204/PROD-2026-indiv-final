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
  const state = useRoundModelState(baseRound.topics);
  const { topics, players, currentQuestion, questionPhase, auctionTurnPlayerId } = state;
  const round = useMemo(() => ({ ...baseRound, topics }), [baseRound, topics]);
  const isRoundValid = useMemo(() => isRoundDataValid(round), [round]);

  useRoundInitialization({
    roundId, baseTopics: baseRound.topics, setPlayers: state.setPlayers, setTopics: state.setTopics,
    setIsHydrated: state.setIsHydrated, setView: state.setView, setCurrentQuestion: state.setCurrentQuestion,
    setAnsweredCellKeys: state.setAnsweredCellKeys, setRuntimeState: state.setRuntimeState,
    setSpecialState: state.setSpecialState,
  });

  const interaction = useRoundInteractionHandlers({
    roundTopics: round.topics, roundId, catInBagPool: specialPools?.catInBag ?? null,
    auctionPool: specialPools?.auction ?? null, answeredCellKeys: state.answeredCellKeys,
    chooserPlayerId: state.chooserPlayerId, defaultChooserPlayerId: state.defaultChooserPlayerId, players,
    runtimeState: state.runtimeState, currentQuestion, questionPhase, activeResponderId: state.activeResponderId,
    failedResponderIds: state.failedResponderIds, specialAnswer: state.specialAnswer,
    catTargetPlayerId: state.catTargetPlayerId, catStake: state.catStake,
    auctionCurrentBid: state.auctionCurrentBid, auctionResponderId: state.auctionResponderId,
    auctionTurnPlayerId, auctionPassedPlayerIds: state.auctionPassedPlayerIds, closeDelayRef,
    setView: state.setView, setCurrentQuestion: state.setCurrentQuestion, setAnsweredCellKeys: state.setAnsweredCellKeys,
    setQuestionPhase: state.setQuestionPhase, setActiveResponderId: state.setActiveResponderId,
    setFailedResponderIds: state.setFailedResponderIds, setRemainingSeconds: state.setRemainingSeconds,
    setChooserPlayerId: state.setChooserPlayerId, setAnswerFeedback: state.setAnswerFeedback,
    setSpecialLabel: state.setSpecialLabel, setSpecialQuestion: state.setSpecialQuestion,
    setSpecialAnswer: state.setSpecialAnswer, setCatTargetPlayerId: state.setCatTargetPlayerId,
    setCatStake: state.setCatStake, setAuctionCurrentBid: state.setAuctionCurrentBid,
    setAuctionResponderId: state.setAuctionResponderId, setAuctionTurnPlayerId: state.setAuctionTurnPlayerId,
    setAuctionPassedPlayerIds: state.setAuctionPassedPlayerIds, setPlayers: state.setPlayers,
  });

  useRoundRuntimeEffects({
    isHydrated: state.isHydrated, players, view: state.view, currentQuestion, questionPhase,
    remainingSeconds: state.remainingSeconds, chooserPlayerId: state.chooserPlayerId,
    defaultChooserPlayerId: state.defaultChooserPlayerId, auctionTurnPlayerId,
    auctionResponderId: state.auctionResponderId, failedResponderIds: state.failedResponderIds,
    runtimeState: state.runtimeState, closeDelayRef, setQuestionPhase: state.setQuestionPhase,
    setActiveResponderId: state.setActiveResponderId, setRemainingSeconds: state.setRemainingSeconds,
    closeCurrentQuestion: interaction.closeCurrentQuestion,
  });

  useRoundPersistence({
    isHydrated: state.isHydrated, roundId, view: state.view, currentQuestionId: currentQuestion?.id ?? null,
    answeredCellKeys: state.answeredCellKeys, runtimeState: state.runtimeState ?? INITIAL_QUESTION_RUNTIME_STATE,
    specialState: state.specialState,
  });

  const catStakeOptions = isSecondRound ? [200, 1000] : [100, 500];
  const auctionMinimumBid = currentQuestion?.points ?? 0;
  const auctionTurnPlayer = players.find((player) => player.id === auctionTurnPlayerId) ?? null;

  return {
    round, isRoundValid, view: state.view, currentQuestion, players, answeredCellKeys: state.answeredCellKeys,
    handleCellClick: interaction.handleCellClick, handleBackToBoard: interaction.handleBackToBoard,
    handleSubmitAnswer: interaction.handleSubmitAnswer, questionPhase, activeResponderId: state.activeResponderId,
    failedResponderIds: state.failedResponderIds, chooserPlayerId: state.chooserPlayerId,
    remainingSeconds: state.remainingSeconds, answerFeedback: state.answerFeedback, specialLabel: state.specialLabel,
    specialQuestion: state.specialQuestion, specialAnswer: state.specialAnswer,
    catTargetPlayerId: state.catTargetPlayerId, catStake: state.catStake,
    catStakeOptions,
    auctionCurrentBid: state.auctionCurrentBid, auctionResponderId: state.auctionResponderId, auctionTurnPlayerId,
    auctionMinimumBid,
    auctionTurnPlayerMaxBid: auctionTurnPlayer?.score ?? null,
    handleSelectCatTarget: interaction.handleSelectCatTarget,
    handleSelectCatStake: interaction.handleSelectCatStake,
    handleAuctionPlaceBid: interaction.handleAuctionPlaceBid,
    handleAuctionPass: interaction.handleAuctionPass,
    devSetPlayerScore: (playerId: string, score: number) => {
      if (!Number.isFinite(score)) return;
      state.setPlayers((prev) =>
        prev.map((player) => (player.id === playerId ? { ...player, score: Math.trunc(score) } : player))
      );
    },
    devSetView: (nextView: "board" | "question") => {
      if (nextView === "question" && !currentQuestion) return;
      state.setView(nextView);
    },
  };
}

