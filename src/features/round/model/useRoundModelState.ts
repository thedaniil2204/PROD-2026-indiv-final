"use client";

import { useMemo, useReducer, useState } from "react";
import {
  INITIAL_PLAYERS,
  INITIAL_RUNTIME_STATE,
  INITIAL_SPECIAL_STATE,
  type RoundPlayer,
  type View,
} from "@/features/round/model/types";
import type { RoundQuestion, RoundTopic } from "@/types/game";
import { runtimeReducer, specialReducer } from "@/features/round/model/roundReducers";
import {
  createRuntimeSetters,
  createSpecialSetters,
} from "@/features/round/model/state/modelStateFactories";

export default function useRoundModelState(baseTopics: RoundTopic[]) {
  const [topics, setTopics] = useState<RoundTopic[]>(baseTopics);
  const [isHydrated, setIsHydrated] = useState(false);
  const [view, setView] = useState<View>("board");
  const [currentQuestion, setCurrentQuestion] = useState<RoundQuestion | null>(null);
  const [answeredCellKeys, setAnsweredCellKeys] = useState<string[]>([]);
  const [runtimeState, runtimeDispatch] = useReducer(runtimeReducer, INITIAL_RUNTIME_STATE);
  const [answerFeedback, setAnswerFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [specialState, specialDispatch] = useReducer(specialReducer, INITIAL_SPECIAL_STATE);
  const [players, setPlayers] = useState<RoundPlayer[]>(INITIAL_PLAYERS);

  const runtimeSetters = useMemo(() => createRuntimeSetters(runtimeDispatch), []);
  const specialSetters = useMemo(() => createSpecialSetters(specialDispatch), []);
  const defaultChooserPlayerId = players[0]?.id ?? INITIAL_PLAYERS[0]?.id ?? null;

  return {
    topics,
    setTopics,
    isHydrated,
    setIsHydrated,
    view,
    setView,
    currentQuestion,
    setCurrentQuestion,
    answeredCellKeys,
    setAnsweredCellKeys,
    questionPhase: runtimeState.questionPhase,
    setQuestionPhase: runtimeSetters.setQuestionPhase,
    activeResponderId: runtimeState.activeResponderId,
    setActiveResponderId: runtimeSetters.setActiveResponderId,
    failedResponderIds: runtimeState.failedResponderIds,
    setFailedResponderIds: runtimeSetters.setFailedResponderIds,
    remainingSeconds: runtimeState.remainingSeconds,
    setRemainingSeconds: runtimeSetters.setRemainingSeconds,
    chooserPlayerId: runtimeState.chooserPlayerId,
    setChooserPlayerId: runtimeSetters.setChooserPlayerId,
    answerFeedback,
    setAnswerFeedback,
    specialLabel: specialState.specialLabel,
    setSpecialLabel: specialSetters.setSpecialLabel,
    specialQuestion: specialState.specialQuestion,
    setSpecialQuestion: specialSetters.setSpecialQuestion,
    specialAnswer: specialState.specialAnswer,
    setSpecialAnswer: specialSetters.setSpecialAnswer,
    catTargetPlayerId: specialState.catTargetPlayerId,
    setCatTargetPlayerId: specialSetters.setCatTargetPlayerId,
    catStake: specialState.catStake,
    setCatStake: specialSetters.setCatStake,
    auctionCurrentBid: specialState.auctionCurrentBid,
    setAuctionCurrentBid: specialSetters.setAuctionCurrentBid,
    auctionResponderId: specialState.auctionResponderId,
    setAuctionResponderId: specialSetters.setAuctionResponderId,
    auctionTurnPlayerId: specialState.auctionTurnPlayerId,
    setAuctionTurnPlayerId: specialSetters.setAuctionTurnPlayerId,
    auctionPassedPlayerIds: specialState.auctionPassedPlayerIds,
    setAuctionPassedPlayerIds: specialSetters.setAuctionPassedPlayerIds,
    catInBagQuestionIds: specialState.catInBagQuestionIds,
    setCatInBagQuestionIds: specialSetters.setCatInBagQuestionIds,
    auctionQuestionIds: specialState.auctionQuestionIds,
    setAuctionQuestionIds: specialSetters.setAuctionQuestionIds,
    players,
    setPlayers,
    defaultChooserPlayerId,
    runtimeState,
    specialState,
    setRuntimeState: runtimeSetters.setRuntimeState,
    setSpecialState: specialSetters.setSpecialState,
  };
}
