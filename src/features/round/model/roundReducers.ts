"use client";

import type { SetStateAction } from "react";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import type { SpecialRoundState } from "@/features/round/model/types";

type RuntimeFieldKey = keyof QuestionRuntimeState;
type SpecialFieldKey = keyof SpecialRoundState;

type RuntimeAction =
  | { type: "replace"; value: SetStateAction<QuestionRuntimeState> }
  | { type: "set_field"; key: RuntimeFieldKey; value: SetStateAction<unknown> };

type SpecialAction =
  | { type: "replace"; value: SetStateAction<SpecialRoundState> }
  | { type: "set_field"; key: SpecialFieldKey; value: SetStateAction<unknown> };

function resolveAction<T>(value: SetStateAction<T>, prev: T): T {
  return typeof value === "function" ? (value as (previous: T) => T)(prev) : value;
}

export function runtimeReducer(
  state: QuestionRuntimeState,
  action: RuntimeAction
): QuestionRuntimeState {
  if (action.type === "replace") {
    return resolveAction(action.value, state);
  }

  const key = action.key;
  const nextField = resolveAction(
    action.value as SetStateAction<QuestionRuntimeState[typeof key]>,
    state[key]
  );
  return { ...state, [key]: nextField };
}

export function specialReducer(state: SpecialRoundState, action: SpecialAction): SpecialRoundState {
  if (action.type === "replace") {
    return resolveAction(action.value, state);
  }

  const key = action.key;
  const nextField = resolveAction(
    action.value as SetStateAction<SpecialRoundState[typeof key]>,
    state[key]
  );
  return { ...state, [key]: nextField };
}
