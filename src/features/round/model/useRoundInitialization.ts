"use client";

import { useEffect } from "react";
import type { SetStateAction } from "react";
import { loadPlayers, loadRoundState } from "@/lib/storage/gameStorage";
import { findQuestionById } from "@/features/round/model/roundSelectors";
import { INITIAL_PLAYERS, type RoundPlayer, type SpecialRoundState } from "@/features/round/model/types";
import type { QuestionRuntimeState } from "@/features/round/model/roundStateMachine";
import type { RoundQuestion, RoundTopic } from "@/types/game";
import type { View } from "@/features/round/model/types";
import {
  buildRestoredRuntimeState,
  buildRestoredSpecialState,
  resolveInitialSpecialTopics,
} from "@/features/round/model/roundInitializationHelpers";

type SetState<T> = (value: SetStateAction<T>) => void;

type UseRoundInitializationParams = {
  roundId: string;
  baseTopics: RoundTopic[];
  setPlayers: SetState<RoundPlayer[]>;
  setTopics: SetState<RoundTopic[]>;
  setIsHydrated: SetState<boolean>;
  setView: SetState<View>;
  setCurrentQuestion: SetState<RoundQuestion | null>;
  setAnsweredCellKeys: SetState<string[]>;
  setRuntimeState: SetState<QuestionRuntimeState>;
  setSpecialState: SetState<SpecialRoundState>;
};

function getInitialChooserPlayerId(roundId: string, players: RoundPlayer[]): string | null {
  if (players.length === 0) return null;
  if (roundId !== "2") return players[0]?.id ?? null;
  return players.reduce((lowest, player) => (player.score < lowest.score ? player : lowest), players[0]).id;
}

export default function useRoundInitialization(params: UseRoundInitializationParams): void {
  const {
    roundId,
    baseTopics,
    setPlayers,
    setTopics,
    setIsHydrated,
    setView,
    setCurrentQuestion,
    setAnsweredCellKeys,
    setRuntimeState,
    setSpecialState,
  } = params;

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const loadedPlayers = loadPlayers();
      const nextPlayers =
        loadedPlayers && loadedPlayers.length > 0 ? (loadedPlayers as RoundPlayer[]) : INITIAL_PLAYERS;
      setPlayers(nextPlayers);

      const restoredState = loadRoundState(roundId);
      const specialTopics = resolveInitialSpecialTopics(baseTopics, restoredState);
      const activeTopics = specialTopics.activeTopics;
      setTopics(activeTopics);
      setSpecialState((prev) => ({
        ...prev,
        catInBagQuestionIds: specialTopics.catInBagQuestionIds,
        auctionQuestionIds: specialTopics.auctionQuestionIds,
      }));

      if (!restoredState) {
        setRuntimeState((prev) => ({
          ...prev,
          chooserPlayerId: getInitialChooserPlayerId(roundId, nextPlayers),
        }));
        setIsHydrated(true);
        return;
      }

      const restoredQuestion = findQuestionById(activeTopics, restoredState.currentQuestionId);
      setView(restoredState.view === "question" && restoredQuestion ? "question" : "board");
      setCurrentQuestion(restoredQuestion);
      setAnsweredCellKeys(restoredState.answeredCellKeys);
      setRuntimeState(buildRestoredRuntimeState(restoredState, nextPlayers[0]?.id ?? null));
      setSpecialState(
        buildRestoredSpecialState(
          restoredState,
          specialTopics.catInBagQuestionIds,
          specialTopics.auctionQuestionIds
        )
      );
      setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, [
    roundId,
    baseTopics,
    setPlayers,
    setTopics,
    setIsHydrated,
    setView,
    setCurrentQuestion,
    setAnsweredCellKeys,
    setRuntimeState,
    setSpecialState,
  ]);
}
