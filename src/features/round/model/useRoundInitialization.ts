"use client";

import { useEffect } from "react";
import { loadPlayers, loadRoundState } from "@/lib/storage/gameStorage";
import { findQuestionById } from "@/features/round/model/roundSelectors";
import { INITIAL_PLAYERS, type RoundPlayer } from "@/features/round/model/types";
import type { RoundTopic } from "@/types/game";
import {
  buildRestoredRuntimeState,
  buildRestoredSpecialState,
  resolveInitialSpecialTopics,
} from "@/features/round/model/roundInitializationHelpers";
import type { RoundModelActions } from "@/features/round/model/state/roundModelActions";

type UseRoundInitializationParams = {
  roundId: string;
  baseTopics: RoundTopic[];
  actions: Pick<
    RoundModelActions,
    | "setPlayers"
    | "setTopics"
    | "setIsHydrated"
    | "setView"
    | "setCurrentQuestion"
    | "setAnsweredCellKeys"
    | "setRuntimeState"
    | "setSpecialState"
  >;
};

function getInitialChooserPlayerId(roundId: string, players: RoundPlayer[]): string | null {
  if (players.length === 0) return null;
  if (roundId !== "2") return players[0]?.id ?? null;
  return players.reduce((lowest, player) => (player.score < lowest.score ? player : lowest), players[0]).id;
}

export default function useRoundInitialization(params: UseRoundInitializationParams): void {
  const { roundId, baseTopics, actions } = params;

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const loadedPlayers = loadPlayers();
      const nextPlayers =
        loadedPlayers && loadedPlayers.length > 0 ? (loadedPlayers as RoundPlayer[]) : INITIAL_PLAYERS;
      actions.setPlayers(nextPlayers);

      const restoredState = loadRoundState(roundId);
      const specialTopics = resolveInitialSpecialTopics(baseTopics, restoredState);
      const activeTopics = specialTopics.activeTopics;
      actions.setTopics(activeTopics);
      actions.setSpecialState((prev) => ({
        ...prev,
        catInBagQuestionIds: specialTopics.catInBagQuestionIds,
        auctionQuestionIds: specialTopics.auctionQuestionIds,
      }));

      if (!restoredState) {
        actions.setRuntimeState((prev) => ({
          ...prev,
          chooserPlayerId: getInitialChooserPlayerId(roundId, nextPlayers),
        }));
        actions.setIsHydrated(true);
        return;
      }

      const restoredQuestion = findQuestionById(activeTopics, restoredState.currentQuestionId);
      actions.setView(restoredState.view === "question" && restoredQuestion ? "question" : "board");
      actions.setCurrentQuestion(restoredQuestion);
      actions.setAnsweredCellKeys(restoredState.answeredCellKeys);
      actions.setRuntimeState(buildRestoredRuntimeState(restoredState, nextPlayers[0]?.id ?? null));
      actions.setSpecialState(
        buildRestoredSpecialState(
          restoredState,
          specialTopics.catInBagQuestionIds,
          specialTopics.auctionQuestionIds
        )
      );
      actions.setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, [
    roundId,
    baseTopics,
    actions,
  ]);
}
