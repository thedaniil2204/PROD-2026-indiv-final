"use client";

import { round1Data } from "@/lib/game/data/round1";
import { generateRoundLayout } from "@/lib/game/generateRoundLayout";
import { QUESTION_TIME_SECONDS, type QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import {
  applySpecialQuestionTypes,
  collectSpecialQuestionIds,
} from "@/features/round/model/roundModelHelpers";
import {
  INITIAL_RUNTIME_STATE,
  INITIAL_SPECIAL_STATE,
  type SpecialRoundState,
} from "@/features/round/model/types";
import type { RoundState, RoundTopic } from "@/types/game";

export function resolveInitialSpecialTopics(
  baseTopics: RoundTopic[],
  restoredState: RoundState | null
): {
  activeTopics: RoundTopic[];
  catInBagQuestionIds: number[];
  auctionQuestionIds: number[];
} {
  const hasStoredSpecialIds =
    Boolean(restoredState?.catInBagQuestionIds?.length) || Boolean(restoredState?.auctionQuestionIds?.length);

  if (hasStoredSpecialIds && restoredState) {
    return {
      activeTopics: applySpecialQuestionTypes(
        baseTopics,
        restoredState.catInBagQuestionIds,
        restoredState.auctionQuestionIds
      ),
      catInBagQuestionIds: restoredState.catInBagQuestionIds,
      auctionQuestionIds: restoredState.auctionQuestionIds,
    };
  }

  const randomizedRound = generateRoundLayout(round1Data, { catInBagCount: 2, auctionCount: 2 });
  const randomizedIds = collectSpecialQuestionIds(randomizedRound.topics);
  const catInBagQuestionIds = [...randomizedIds.catInBagQuestionIds];
  const auctionQuestionIds = [...randomizedIds.auctionQuestionIds];

  if (restoredState && restoredState.currentQuestionId !== null) {
    if (
      restoredState.questionPhase.startsWith("cat_") &&
      !catInBagQuestionIds.includes(restoredState.currentQuestionId)
    ) {
      catInBagQuestionIds.push(restoredState.currentQuestionId);
    } else if (
      restoredState.questionPhase.startsWith("auction_") &&
      !auctionQuestionIds.includes(restoredState.currentQuestionId)
    ) {
      auctionQuestionIds.push(restoredState.currentQuestionId);
    }
  }

  return {
    activeTopics: applySpecialQuestionTypes(baseTopics, catInBagQuestionIds, auctionQuestionIds),
    catInBagQuestionIds,
    auctionQuestionIds,
  };
}

export function buildRestoredRuntimeState(
  restoredState: RoundState,
  fallbackChooserPlayerId: string | null
): QuestionRuntimeState {
  return {
    ...INITIAL_RUNTIME_STATE,
    questionPhase: restoredState.questionPhase,
    activeResponderId: restoredState.activeResponderId,
    failedResponderIds: restoredState.failedResponderIds,
    remainingSeconds:
      restoredState.remainingSeconds ??
      (restoredState.questionPhase === "waiting_buzz" ? QUESTION_TIME_SECONDS : null),
    chooserPlayerId: restoredState.chooserPlayerId ?? fallbackChooserPlayerId,
  };
}

export function buildRestoredSpecialState(
  restoredState: RoundState,
  catInBagQuestionIds: number[],
  auctionQuestionIds: number[]
): SpecialRoundState {
  return {
    ...INITIAL_SPECIAL_STATE,
    specialLabel: restoredState.specialLabel,
    specialQuestion: restoredState.specialQuestion,
    specialAnswer: restoredState.specialAnswer,
    catTargetPlayerId: restoredState.catTargetPlayerId,
    catStake: restoredState.catStake,
    auctionCurrentBid: restoredState.auctionCurrentBid,
    auctionResponderId: restoredState.auctionResponderId,
    auctionTurnPlayerId: restoredState.auctionTurnPlayerId,
    auctionPassedPlayerIds: restoredState.auctionPassedPlayerIds,
    catInBagQuestionIds,
    auctionQuestionIds,
  };
}

