import { closeQuestionState, openQuestionState } from "@/features/round/model/roundStateMachine";

export type CoreRuntimePatch = {
  questionPhase: ReturnType<typeof openQuestionState>["questionPhase"];
  activeResponderId: string | null;
  failedResponderIds: string[];
  remainingSeconds: number | null;
  chooserPlayerId: string | null;
};

export type CoreSpecialPatch = {
  specialLabel: string | null;
  specialQuestion: string | null;
  specialAnswer: string | string[] | null;
  catTargetPlayerId: string | null;
  catStake: number | null;
  auctionCurrentBid: number | null;
  auctionResponderId: string | null;
  auctionTurnPlayerId: string | null;
  auctionPassedPlayerIds: string[];
};

export function createResetSpecialPatch(): CoreSpecialPatch {
  return {
    specialLabel: null,
    specialQuestion: null,
    specialAnswer: null,
    catTargetPlayerId: null,
    catStake: null,
    auctionCurrentBid: null,
    auctionResponderId: null,
    auctionTurnPlayerId: null,
    auctionPassedPlayerIds: [],
  };
}

export function createOpenRegularPatch(chooserPlayerId: string | null): CoreRuntimePatch {
  return openQuestionState(chooserPlayerId);
}

export function createClosePatch(nextChooserPlayerId: string | null): CoreRuntimePatch {
  return closeQuestionState(nextChooserPlayerId);
}
