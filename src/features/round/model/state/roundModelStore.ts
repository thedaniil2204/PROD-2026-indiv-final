import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import {
  INITIAL_PLAYERS,
  INITIAL_RUNTIME_STATE,
  INITIAL_SPECIAL_STATE,
  type RoundPlayer,
  type View,
} from "@/features/round/model/types";
import type { RoundQuestion, RoundTopic } from "@/types/game";

type SetStateAction<T> = T | ((previous: T) => T);

export type RoundModelState = {
  topics: RoundTopic[];
  isHydrated: boolean;
  view: View;
  currentQuestion: RoundQuestion | null;
  answeredCellKeys: string[];
  runtimeState: QuestionRuntimeState;
  answerFeedback: "correct" | "incorrect" | null;
  specialState: typeof INITIAL_SPECIAL_STATE;
  players: RoundPlayer[];
};

export type RoundModelAction =
  | { type: "set_topics"; value: SetStateAction<RoundTopic[]> }
  | { type: "set_is_hydrated"; value: SetStateAction<boolean> }
  | { type: "set_view"; value: SetStateAction<View> }
  | { type: "set_current_question"; value: SetStateAction<RoundQuestion | null> }
  | { type: "set_answered_cell_keys"; value: SetStateAction<string[]> }
  | { type: "set_runtime_state"; value: SetStateAction<QuestionRuntimeState> }
  | { type: "patch_runtime_state"; value: Partial<QuestionRuntimeState> }
  | { type: "set_answer_feedback"; value: SetStateAction<"correct" | "incorrect" | null> }
  | { type: "set_special_state"; value: SetStateAction<typeof INITIAL_SPECIAL_STATE> }
  | { type: "patch_special_state"; value: Partial<typeof INITIAL_SPECIAL_STATE> }
  | { type: "set_players"; value: SetStateAction<RoundPlayer[]> };

function resolveAction<T>(value: SetStateAction<T>, previous: T): T {
  return typeof value === "function" ? (value as (prev: T) => T)(previous) : value;
}

export function createInitialRoundModelState(baseTopics: RoundTopic[]): RoundModelState {
  return {
    topics: baseTopics,
    isHydrated: false,
    view: "board",
    currentQuestion: null,
    answeredCellKeys: [],
    runtimeState: INITIAL_RUNTIME_STATE,
    answerFeedback: null,
    specialState: INITIAL_SPECIAL_STATE,
    players: INITIAL_PLAYERS,
  };
}

export function roundModelReducer(state: RoundModelState, action: RoundModelAction): RoundModelState {
  switch (action.type) {
    case "set_topics":
      return { ...state, topics: resolveAction(action.value, state.topics) };
    case "set_is_hydrated":
      return { ...state, isHydrated: resolveAction(action.value, state.isHydrated) };
    case "set_view":
      return { ...state, view: resolveAction(action.value, state.view) };
    case "set_current_question":
      return { ...state, currentQuestion: resolveAction(action.value, state.currentQuestion) };
    case "set_answered_cell_keys":
      return { ...state, answeredCellKeys: resolveAction(action.value, state.answeredCellKeys) };
    case "set_runtime_state":
      return { ...state, runtimeState: resolveAction(action.value, state.runtimeState) };
    case "patch_runtime_state":
      return { ...state, runtimeState: { ...state.runtimeState, ...action.value } };
    case "set_answer_feedback":
      return { ...state, answerFeedback: resolveAction(action.value, state.answerFeedback) };
    case "set_special_state":
      return { ...state, specialState: resolveAction(action.value, state.specialState) };
    case "patch_special_state":
      return { ...state, specialState: { ...state.specialState, ...action.value } };
    case "set_players":
      return { ...state, players: resolveAction(action.value, state.players) };
    default:
      return state;
  }
}
