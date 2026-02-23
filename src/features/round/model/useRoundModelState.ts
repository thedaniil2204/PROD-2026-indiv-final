"use client";

import { useMemo, useReducer } from "react";
import {
  INITIAL_PLAYERS,
} from "@/features/round/model/types";
import type { RoundTopic } from "@/types/game";
import {
  createInitialRoundModelState,
  roundModelReducer,
} from "@/features/round/model/state/roundModelStore";
import { createRoundModelActions } from "@/features/round/model/state/roundModelActions";

export default function useRoundModelState(baseTopics: RoundTopic[]) {
  const [modelState, dispatch] = useReducer(roundModelReducer, baseTopics, createInitialRoundModelState);
  const { players } = modelState;
  const defaultChooserPlayerId = players[0]?.id ?? INITIAL_PLAYERS[0]?.id ?? null;

  const actions = useMemo(() => createRoundModelActions(dispatch), []);

  return {
    modelState,
    defaultChooserPlayerId,
    actions,
  };
}
