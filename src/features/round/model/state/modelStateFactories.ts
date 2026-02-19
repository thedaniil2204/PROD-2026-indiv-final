import type { Dispatch, SetStateAction } from "react";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import type { SpecialRoundState } from "@/features/round/model/types";

type RuntimeDispatch = Dispatch<
  | { type: "replace"; value: SetStateAction<QuestionRuntimeState> }
  | { type: "set_field"; key: keyof QuestionRuntimeState; value: SetStateAction<unknown> }
>;

type SpecialDispatch = Dispatch<
  | { type: "replace"; value: SetStateAction<SpecialRoundState> }
  | { type: "set_field"; key: keyof SpecialRoundState; value: SetStateAction<unknown> }
>;

export function createRuntimeSetters(runtimeDispatch: RuntimeDispatch) {
  return {
    setRuntimeState: (value: SetStateAction<QuestionRuntimeState>) => runtimeDispatch({ type: "replace", value }),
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
  };
}

export function createSpecialSetters(specialDispatch: SpecialDispatch) {
  return {
    setSpecialState: (value: SetStateAction<SpecialRoundState>) => specialDispatch({ type: "replace", value }),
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
  };
}
