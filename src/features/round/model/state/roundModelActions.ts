import type { Dispatch } from "react";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import { INITIAL_SPECIAL_STATE, type RoundPlayer, type View } from "@/features/round/model/types";
import type { RoundQuestion, RoundTopic } from "@/types/game";
import type { RoundModelAction } from "@/features/round/model/state/roundModelStore";

type SetStateAction<T> = T | ((previous: T) => T);

function resolveAction<T>(value: SetStateAction<T>, previous: T): T {
  return typeof value === "function" ? (value as (prev: T) => T)(previous) : value;
}

export function createRoundModelActions(dispatch: Dispatch<RoundModelAction>) {
  return {
    setTopics: (value: SetStateAction<RoundTopic[]>) => dispatch({ type: "set_topics", value }),
    setIsHydrated: (value: SetStateAction<boolean>) => dispatch({ type: "set_is_hydrated", value }),
    setView: (value: SetStateAction<View>) => dispatch({ type: "set_view", value }),
    setCurrentQuestion: (value: SetStateAction<RoundQuestion | null>) =>
      dispatch({ type: "set_current_question", value }),
    setAnsweredCellKeys: (value: SetStateAction<string[]>) =>
      dispatch({ type: "set_answered_cell_keys", value }),
    setRuntimeState: (value: SetStateAction<QuestionRuntimeState>) =>
      dispatch({ type: "set_runtime_state", value }),
    patchRuntimeState: (value: Partial<QuestionRuntimeState>) =>
      dispatch({ type: "patch_runtime_state", value }),
    setQuestionPhase: (value: SetStateAction<QuestionRuntimeState["questionPhase"]>) =>
      dispatch({
        type: "set_runtime_state",
        value: (prev) => ({ ...prev, questionPhase: resolveAction(value, prev.questionPhase) }),
      }),
    setActiveResponderId: (value: SetStateAction<QuestionRuntimeState["activeResponderId"]>) =>
      dispatch({
        type: "set_runtime_state",
        value: (prev) => ({ ...prev, activeResponderId: resolveAction(value, prev.activeResponderId) }),
      }),
    setFailedResponderIds: (value: SetStateAction<QuestionRuntimeState["failedResponderIds"]>) =>
      dispatch({
        type: "set_runtime_state",
        value: (prev) => ({ ...prev, failedResponderIds: resolveAction(value, prev.failedResponderIds) }),
      }),
    setRemainingSeconds: (value: SetStateAction<QuestionRuntimeState["remainingSeconds"]>) =>
      dispatch({
        type: "set_runtime_state",
        value: (prev) => ({ ...prev, remainingSeconds: resolveAction(value, prev.remainingSeconds) }),
      }),
    setChooserPlayerId: (value: SetStateAction<QuestionRuntimeState["chooserPlayerId"]>) =>
      dispatch({
        type: "set_runtime_state",
        value: (prev) => ({ ...prev, chooserPlayerId: resolveAction(value, prev.chooserPlayerId) }),
      }),
    setAnswerFeedback: (value: SetStateAction<"correct" | "incorrect" | null>) =>
      dispatch({ type: "set_answer_feedback", value }),
    setSpecialState: (value: SetStateAction<typeof INITIAL_SPECIAL_STATE>) =>
      dispatch({ type: "set_special_state", value }),
    patchSpecialState: (value: Partial<typeof INITIAL_SPECIAL_STATE>) =>
      dispatch({ type: "patch_special_state", value }),
    setSpecialLabel: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["specialLabel"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, specialLabel: resolveAction(value, prev.specialLabel) }),
      }),
    setSpecialQuestion: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["specialQuestion"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, specialQuestion: resolveAction(value, prev.specialQuestion) }),
      }),
    setSpecialAnswer: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["specialAnswer"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, specialAnswer: resolveAction(value, prev.specialAnswer) }),
      }),
    setCatTargetPlayerId: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["catTargetPlayerId"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, catTargetPlayerId: resolveAction(value, prev.catTargetPlayerId) }),
      }),
    setCatStake: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["catStake"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, catStake: resolveAction(value, prev.catStake) }),
      }),
    setAuctionCurrentBid: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["auctionCurrentBid"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, auctionCurrentBid: resolveAction(value, prev.auctionCurrentBid) }),
      }),
    setAuctionResponderId: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["auctionResponderId"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, auctionResponderId: resolveAction(value, prev.auctionResponderId) }),
      }),
    setAuctionTurnPlayerId: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["auctionTurnPlayerId"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, auctionTurnPlayerId: resolveAction(value, prev.auctionTurnPlayerId) }),
      }),
    setAuctionPassedPlayerIds: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["auctionPassedPlayerIds"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, auctionPassedPlayerIds: resolveAction(value, prev.auctionPassedPlayerIds) }),
      }),
    setCatInBagQuestionIds: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["catInBagQuestionIds"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, catInBagQuestionIds: resolveAction(value, prev.catInBagQuestionIds) }),
      }),
    setAuctionQuestionIds: (value: SetStateAction<(typeof INITIAL_SPECIAL_STATE)["auctionQuestionIds"]>) =>
      dispatch({
        type: "set_special_state",
        value: (prev) => ({ ...prev, auctionQuestionIds: resolveAction(value, prev.auctionQuestionIds) }),
      }),
    setPlayers: (value: SetStateAction<RoundPlayer[]>) => dispatch({ type: "set_players", value }),
  };
}

export type RoundModelActions = ReturnType<typeof createRoundModelActions>;
