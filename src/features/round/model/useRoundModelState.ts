"use client";

import { useMemo, useReducer, useState } from "react";
import type { SetStateAction } from "react";
import {
  INITIAL_PLAYERS,
  INITIAL_RUNTIME_STATE,
  INITIAL_SPECIAL_STATE,
  type RoundPlayer,
  type View,
} from "@/features/round/model/types";
import type { RoundQuestion, RoundTopic } from "@/types/game";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import type { SpecialRoundState } from "@/features/round/model/types";
import { runtimeReducer, specialReducer } from "@/features/round/model/roundReducers";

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

  const runtimeSetters = useMemo(
    () => ({
      setRuntimeState: (value: SetStateAction<QuestionRuntimeState>) =>
        runtimeDispatch({ type: "replace", value }),
      setQuestionPhase: (value: SetStateAction<QuestionRuntimeState["questionPhase"]>) =>
        runtimeDispatch({ type: "set_field", key: "questionPhase", value }),
      setActiveResponderId: (value: SetStateAction<QuestionRuntimeState["activeResponderId"]>) =>
        runtimeDispatch({ type: "set_field", key: "activeResponderId", value }),
      setFailedResponderIds: (value: SetStateAction<QuestionRuntimeState["failedResponderIds"]>) =>
        runtimeDispatch({ type: "set_field", key: "failedResponderIds", value }),
      setRemainingSeconds: (value: SetStateAction<QuestionRuntimeState["remainingSeconds"]>) =>
        runtimeDispatch({ type: "set_field", key: "remainingSeconds", value }),
      setChooserPlayerId: (value: SetStateAction<QuestionRuntimeState["chooserPlayerId"]>) =>
        runtimeDispatch({ type: "set_field", key: "chooserPlayerId", value }),
    }),
    []
  );
  const specialSetters = useMemo(
    () => ({
      setSpecialState: (value: SetStateAction<SpecialRoundState>) =>
        specialDispatch({ type: "replace", value }),
      setSpecialLabel: (value: SetStateAction<SpecialRoundState["specialLabel"]>) =>
        specialDispatch({ type: "set_field", key: "specialLabel", value }),
      setSpecialQuestion: (value: SetStateAction<SpecialRoundState["specialQuestion"]>) =>
        specialDispatch({ type: "set_field", key: "specialQuestion", value }),
      setSpecialAnswer: (value: SetStateAction<SpecialRoundState["specialAnswer"]>) =>
        specialDispatch({ type: "set_field", key: "specialAnswer", value }),
      setCatTargetPlayerId: (value: SetStateAction<SpecialRoundState["catTargetPlayerId"]>) =>
        specialDispatch({ type: "set_field", key: "catTargetPlayerId", value }),
      setCatStake: (value: SetStateAction<SpecialRoundState["catStake"]>) =>
        specialDispatch({ type: "set_field", key: "catStake", value }),
      setAuctionCurrentBid: (value: SetStateAction<SpecialRoundState["auctionCurrentBid"]>) =>
        specialDispatch({ type: "set_field", key: "auctionCurrentBid", value }),
      setAuctionResponderId: (value: SetStateAction<SpecialRoundState["auctionResponderId"]>) =>
        specialDispatch({ type: "set_field", key: "auctionResponderId", value }),
      setAuctionTurnPlayerId: (value: SetStateAction<SpecialRoundState["auctionTurnPlayerId"]>) =>
        specialDispatch({ type: "set_field", key: "auctionTurnPlayerId", value }),
      setAuctionPassedPlayerIds: (value: SetStateAction<SpecialRoundState["auctionPassedPlayerIds"]>) =>
        specialDispatch({ type: "set_field", key: "auctionPassedPlayerIds", value }),
      setCatInBagQuestionIds: (value: SetStateAction<SpecialRoundState["catInBagQuestionIds"]>) =>
        specialDispatch({ type: "set_field", key: "catInBagQuestionIds", value }),
      setAuctionQuestionIds: (value: SetStateAction<SpecialRoundState["auctionQuestionIds"]>) =>
        specialDispatch({ type: "set_field", key: "auctionQuestionIds", value }),
    }),
    []
  );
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
