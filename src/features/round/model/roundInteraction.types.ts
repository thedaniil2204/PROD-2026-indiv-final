"use client";

import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import type { QuestionPhase, RoundQuestion, RoundTopic, SpecialQuestionBankItem } from "@/types/game";
import type { RoundPlayer } from "@/features/round/model/types";

export type SetState<T> = Dispatch<SetStateAction<T>>;

export type UseRoundInteractionHandlersParams = {
  roundTopics: RoundTopic[];
  roundId: string;
  catInBagPool: SpecialQuestionBankItem[] | null;
  auctionPool: SpecialQuestionBankItem[] | null;
  answeredCellKeys: string[];
  chooserPlayerId: string | null;
  defaultChooserPlayerId: string | null;
  players: RoundPlayer[];
  runtimeState: QuestionRuntimeState;
  currentQuestion: RoundQuestion | null;
  questionPhase: QuestionPhase;
  activeResponderId: string | null;
  failedResponderIds: string[];
  specialAnswer: string | null;
  catTargetPlayerId: string | null;
  catStake: number | null;
  auctionCurrentBid: number | null;
  auctionResponderId: string | null;
  auctionTurnPlayerId: string | null;
  auctionPassedPlayerIds: string[];
  closeDelayRef: MutableRefObject<number | null>;
  setView: SetState<"board" | "question">;
  setCurrentQuestion: SetState<RoundQuestion | null>;
  setAnsweredCellKeys: SetState<string[]>;
  setQuestionPhase: SetState<QuestionPhase>;
  setActiveResponderId: SetState<string | null>;
  setFailedResponderIds: SetState<string[]>;
  setRemainingSeconds: SetState<number | null>;
  setChooserPlayerId: SetState<string | null>;
  setAnswerFeedback: SetState<"correct" | "incorrect" | null>;
  setSpecialLabel: SetState<string | null>;
  setSpecialQuestion: SetState<string | null>;
  setSpecialAnswer: SetState<string | null>;
  setCatTargetPlayerId: SetState<string | null>;
  setCatStake: SetState<number | null>;
  setAuctionCurrentBid: SetState<number | null>;
  setAuctionResponderId: SetState<string | null>;
  setAuctionTurnPlayerId: SetState<string | null>;
  setAuctionPassedPlayerIds: SetState<string[]>;
  setPlayers: SetState<RoundPlayer[]>;
};

export type UseRoundInteractionHandlersResult = {
  handleCellClick: (topicId: number, points: number) => void;
  handleBackToBoard: () => void;
  handleSubmitAnswer: (value: string, playerId: string) => void;
  handleSelectCatTarget: (playerId: string) => void;
  handleSelectCatStake: (stake: number) => void;
  handleAuctionPlaceBid: (bid: number) => void;
  handleAuctionPass: () => void;
  closeCurrentQuestion: (question: RoundQuestion, nextChooserPlayerId: string | null) => void;
};
