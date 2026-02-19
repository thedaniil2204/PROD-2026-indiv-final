"use client";

import { useMemo, useRef } from "react";
import { round1Data } from "@/lib/game/data/round1";
import { generateRoundLayout, isRoundDataValid } from "@/lib/game/generateRoundLayout";
import { INITIAL_QUESTION_RUNTIME_STATE } from "@/features/round/model/roundStateMachine";
import useRoundInitialization from "@/features/round/model/useRoundInitialization";
import useRoundInteractionHandlers from "@/features/round/model/useRoundInteractionHandlers";
import useRoundModelState from "@/features/round/model/useRoundModelState";
import useRoundPersistence from "@/features/round/model/useRoundPersistence";
import useRoundRuntimeEffects from "@/features/round/model/useRoundRuntimeEffects";

export default function useRoundPageModel(roundId: string) {
  const closeDelayRef = useRef<number | null>(null);
  const baseRound = useMemo(() => generateRoundLayout(round1Data), []);
  const state = useRoundModelState(baseRound.topics);
  const { topics, players, currentQuestion, questionPhase, auctionTurnPlayerId } = state;
  const round = useMemo(() => ({ ...baseRound, topics }), [baseRound, topics]);
  const isRoundValid = useMemo(() => isRoundDataValid(round), [round]);

  useRoundInitialization({
    roundId,
    baseTopics: baseRound.topics,
    setPlayers: state.setPlayers,
    setTopics: state.setTopics,
    setIsHydrated: state.setIsHydrated,
    setView: state.setView,
    setCurrentQuestion: state.setCurrentQuestion,
    setAnsweredCellKeys: state.setAnsweredCellKeys,
    setRuntimeState: state.setRuntimeState,
    setSpecialState: state.setSpecialState,
  });

  const {
    handleCellClick,
    handleBackToBoard,
    handleSubmitAnswer,
    handleSelectCatTarget,
    handleSelectCatStake,
    handleAuctionPlaceBid,
    handleAuctionPass,
    closeCurrentQuestion,
  } = useRoundInteractionHandlers({
    roundTopics: round.topics,
    answeredCellKeys: state.answeredCellKeys,
    chooserPlayerId: state.chooserPlayerId,
    defaultChooserPlayerId: state.defaultChooserPlayerId,
    players,
    runtimeState: state.runtimeState,
    currentQuestion,
    questionPhase,
    activeResponderId: state.activeResponderId,
    failedResponderIds: state.failedResponderIds,
    specialAnswer: state.specialAnswer,
    catTargetPlayerId: state.catTargetPlayerId,
    catStake: state.catStake,
    auctionCurrentBid: state.auctionCurrentBid,
    auctionResponderId: state.auctionResponderId,
    auctionTurnPlayerId,
    auctionPassedPlayerIds: state.auctionPassedPlayerIds,
    closeDelayRef,
    setView: state.setView,
    setCurrentQuestion: state.setCurrentQuestion,
    setAnsweredCellKeys: state.setAnsweredCellKeys,
    setQuestionPhase: state.setQuestionPhase,
    setActiveResponderId: state.setActiveResponderId,
    setFailedResponderIds: state.setFailedResponderIds,
    setRemainingSeconds: state.setRemainingSeconds,
    setChooserPlayerId: state.setChooserPlayerId,
    setAnswerFeedback: state.setAnswerFeedback,
    setSpecialLabel: state.setSpecialLabel,
    setSpecialQuestion: state.setSpecialQuestion,
    setSpecialAnswer: state.setSpecialAnswer,
    setCatTargetPlayerId: state.setCatTargetPlayerId,
    setCatStake: state.setCatStake,
    setAuctionCurrentBid: state.setAuctionCurrentBid,
    setAuctionResponderId: state.setAuctionResponderId,
    setAuctionTurnPlayerId: state.setAuctionTurnPlayerId,
    setAuctionPassedPlayerIds: state.setAuctionPassedPlayerIds,
    setPlayers: state.setPlayers,
  });

  useRoundRuntimeEffects({
    isHydrated: state.isHydrated,
    players,
    view: state.view,
    currentQuestion,
    questionPhase,
    remainingSeconds: state.remainingSeconds,
    chooserPlayerId: state.chooserPlayerId,
    defaultChooserPlayerId: state.defaultChooserPlayerId,
    auctionTurnPlayerId,
    auctionResponderId: state.auctionResponderId,
    failedResponderIds: state.failedResponderIds,
    runtimeState: state.runtimeState,
    closeDelayRef,
    setQuestionPhase: state.setQuestionPhase,
    setActiveResponderId: state.setActiveResponderId,
    setRemainingSeconds: state.setRemainingSeconds,
    closeCurrentQuestion,
  });

  useRoundPersistence({
    isHydrated: state.isHydrated,
    roundId,
    view: state.view,
    currentQuestionId: currentQuestion?.id ?? null,
    answeredCellKeys: state.answeredCellKeys,
    runtimeState: state.runtimeState ?? INITIAL_QUESTION_RUNTIME_STATE,
    specialState: state.specialState,
  });

  const catStakeOptions = roundId === "2" ? [200, 1000] : [100, 500];
  const auctionMinimumBid = currentQuestion?.points ?? 0;
  const auctionTurnPlayer = players.find((player) => player.id === auctionTurnPlayerId) ?? null;

  return {
    round,
    isRoundValid,
    view: state.view,
    currentQuestion,
    players,
    answeredCellKeys: state.answeredCellKeys,
    handleCellClick,
    handleBackToBoard,
    handleSubmitAnswer,
    questionPhase,
    activeResponderId: state.activeResponderId,
    failedResponderIds: state.failedResponderIds,
    chooserPlayerId: state.chooserPlayerId,
    remainingSeconds: state.remainingSeconds,
    answerFeedback: state.answerFeedback,
    specialLabel: state.specialLabel,
    specialQuestion: state.specialQuestion,
    catTargetPlayerId: state.catTargetPlayerId,
    catStake: state.catStake,
    catStakeOptions,
    auctionCurrentBid: state.auctionCurrentBid,
    auctionResponderId: state.auctionResponderId,
    auctionTurnPlayerId,
    auctionMinimumBid,
    auctionTurnPlayerMaxBid: auctionTurnPlayer?.score ?? null,
    handleSelectCatTarget,
    handleSelectCatStake,
    handleAuctionPlaceBid,
    handleAuctionPass,
  };
}

