"use client";

import type { MutableRefObject } from "react";
import type { RoundQuestion, RoundTopic, SpecialQuestionBankItem } from "@/types/game";
import type { RoundModelState } from "@/features/round/model/state/roundModelStore";
import type { RoundModelActions } from "@/features/round/model/state/roundModelActions";

export type UseRoundInteractionHandlersParams = {
  roundTopics: RoundTopic[];
  roundId: string;
  catInBagPool: SpecialQuestionBankItem[] | null;
  auctionPool: SpecialQuestionBankItem[] | null;
  defaultChooserPlayerId: string | null;
  modelState: RoundModelState;
  actions: RoundModelActions;
  closeDelayRef: MutableRefObject<number | null>;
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
