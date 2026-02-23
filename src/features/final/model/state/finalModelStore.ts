import type { Dispatch } from "react";
import { finalQuestionData } from "@/lib/game/data/final";
import type { FinalParticipant, FinalStoredState } from "@/lib/storage/finalStorage";
import type { StoredRoundPlayer } from "@/lib/storage/gameStorage";
import {
  FINAL_TIMER_SECONDS,
  applyFinalAnswer,
  mergeFinalScores,
  parseStakeInput,
  toFinalParticipants,
} from "@/features/final/model/finalModelHelpers";

type FinalPhase = FinalStoredState["phase"];

export type FinalModelAction =
  | { type: "replace_state"; value: FinalStoredState }
  | { type: "set_phase"; phase: FinalPhase }
  | { type: "set_stake_input"; value: string }
  | { type: "set_answer_input"; value: string }
  | { type: "start_stake_stage" }
  | { type: "confirm_stake" }
  | { type: "start_answer_turn" }
  | { type: "submit_current_answer" }
  | { type: "open_result" }
  | { type: "tick_answer_timer" }
  | { type: "dev_set_participant_score"; playerId: string; score: number };

export function createInitialFinalState(
  storedState: FinalStoredState | null,
  players: StoredRoundPlayer[]
): FinalStoredState {
  if (storedState) return storedState;
  return {
    phase: "stake_intro",
    participants: toFinalParticipants(players),
    allPlayers: players,
    currentStakeIndex: 0,
    currentAnswerIndex: 0,
    activePlayerId: null,
    remainingSeconds: null,
    stakeInput: "",
    answerInput: "",
  };
}

export function finalModelReducer(state: FinalStoredState, action: FinalModelAction): FinalStoredState {
  switch (action.type) {
    case "replace_state":
      return action.value;
    case "set_phase":
      return { ...state, phase: action.phase };
    case "set_stake_input":
      return { ...state, stakeInput: action.value };
    case "set_answer_input":
      return { ...state, answerInput: action.value };
    case "start_stake_stage":
      return { ...state, phase: "stake_turn", currentStakeIndex: 0 };
    case "confirm_stake": {
      const current = state.participants[state.currentStakeIndex];
      if (!current) return state;
      const stake = parseStakeInput(state.stakeInput, current.score);
      if (stake === null) return state;
      const nextParticipants = state.participants.map((participant, index) =>
        index === state.currentStakeIndex ? { ...participant, stake } : participant
      );
      const nextIndex = state.currentStakeIndex + 1;
      return {
        ...state,
        participants: nextParticipants,
        stakeInput: "",
        currentStakeIndex: nextIndex,
        phase: nextIndex >= nextParticipants.length ? "answer_ready" : "stake_turn",
      };
    }
    case "start_answer_turn":
      return {
        ...state,
        phase: "answering",
        activePlayerId: state.participants[state.currentAnswerIndex]?.id ?? null,
        remainingSeconds: FINAL_TIMER_SECONDS,
      };
    case "submit_current_answer": {
      const current = state.participants[state.currentAnswerIndex];
      if (!current) return state;
      const nextParticipants = state.participants.map((participant, index) =>
        index === state.currentAnswerIndex
          ? applyFinalAnswer(participant, state.answerInput, finalQuestionData.answer)
          : participant
      );
      const nextIndex = state.currentAnswerIndex + 1;
      return {
        ...state,
        participants: nextParticipants,
        answerInput: "",
        remainingSeconds: null,
        currentAnswerIndex: nextIndex,
        activePlayerId: null,
        phase: nextIndex >= nextParticipants.length ? "reveal" : "answer_ready",
      };
    }
    case "open_result": {
      const mergedPlayers = mergeFinalScores(state.allPlayers, state.participants);
      return { ...state, allPlayers: mergedPlayers, phase: "result" };
    }
    case "tick_answer_timer":
      return {
        ...state,
        remainingSeconds: Math.max((state.remainingSeconds ?? 1) - 1, 0),
      };
    case "dev_set_participant_score": {
      const normalized = Math.trunc(action.score);
      const participants: FinalParticipant[] = state.participants.map((participant) =>
        participant.id === action.playerId
          ? { ...participant, score: normalized, finalScore: normalized }
          : participant
      );
      const allPlayers = state.allPlayers.map((player) =>
        player.id === action.playerId ? { ...player, score: normalized } : player
      );
      return { ...state, participants, allPlayers };
    }
    default:
      return state;
  }
}

export function createFinalModelActions(dispatch: Dispatch<FinalModelAction>) {
  return {
    replaceState: (value: FinalStoredState) => dispatch({ type: "replace_state", value }),
    setPhase: (phase: FinalPhase) => dispatch({ type: "set_phase", phase }),
    setStakeInput: (value: string) => dispatch({ type: "set_stake_input", value }),
    setAnswerInput: (value: string) => dispatch({ type: "set_answer_input", value }),
    startStakeStage: () => dispatch({ type: "start_stake_stage" }),
    confirmStake: () => dispatch({ type: "confirm_stake" }),
    startAnswerTurn: () => dispatch({ type: "start_answer_turn" }),
    submitCurrentAnswer: () => dispatch({ type: "submit_current_answer" }),
    openResult: () => dispatch({ type: "open_result" }),
    tickAnswerTimer: () => dispatch({ type: "tick_answer_timer" }),
    devSetParticipantScore: (playerId: string, score: number) =>
      dispatch({ type: "dev_set_participant_score", playerId, score }),
  };
}

export type FinalModelActions = ReturnType<typeof createFinalModelActions>;
