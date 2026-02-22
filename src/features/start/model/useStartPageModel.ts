"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { clearGameState, loadPlayers, loadRoundState, savePlayers } from "@/lib/storage/gameStorage";
import { loadFinalState } from "@/lib/storage/finalStorage";
import {
  clearStartDraftPlayers,
  loadStartDraftPlayers,
  saveStartDraftPlayers,
} from "@/lib/storage/startDraftStorage";
import type { CharacterAppearance } from "@/types/character";
import {
  buildPreparedPlayers,
  INITIAL_PLAYERS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  Screen,
  type StartPlayer,
  validateStartPlayers,
} from "@/features/start/model/playerSetup";

type SaveCharacterPayload = {
  name: string;
  characterIndex: number;
  appearance: CharacterAppearance;
};

export default function useStartPageModel() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("start");
  const [editingPlayerIndex, setEditingPlayerIndex] = useState<number | null>(null);
  const [players, setPlayers] = useState<StartPlayer[]>(() => [...INITIAL_PLAYERS]);
  const [hasLoadedDraft, setHasLoadedDraft] = useState(false);

  useEffect(() => {
    const savedPlayers = loadStartDraftPlayers();
    if (savedPlayers && savedPlayers.length >= MIN_PLAYERS && savedPlayers.length <= MAX_PLAYERS) {
      setPlayers((prev) => {
        const hasUserInput = prev.some((player) => Boolean(player.name.trim()) || Boolean(player.key));
        return hasUserInput ? prev : savedPlayers;
      });
    }
    setHasLoadedDraft(true);
  }, []);

  useEffect(() => {
    if (!hasLoadedDraft) return;
    saveStartDraftPlayers(players);
  }, [players, hasLoadedDraft]);
  useEffect(() => {
    const storedPlayers = loadPlayers();
    if (!storedPlayers || storedPlayers.length === 0) return;
    const finalState = loadFinalState();
    if (finalState) {
      router.replace("/final/");
      return;
    }
    const round2State = loadRoundState("2");
    if (round2State) {
      router.replace("/round/2/");
      return;
    }
    const round1State = loadRoundState("1");
    if (round1State) {
      router.replace("/round/1/");
    }
  }, [router]);
  const updatePlayer = useCallback((index: number, patch: Partial<StartPlayer>) => {
    setPlayers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  }, []);

  const handleNameChange = useCallback((index: number, value: string) => {
    updatePlayer(index, { name: value });
  }, [updatePlayer]);

  const handleKeyChange = useCallback((index: number, key: string) => {
    updatePlayer(index, { key });
  }, [updatePlayer]);

  const handleProfileClick = useCallback((index: number) => {
    setEditingPlayerIndex(index);
    setScreen("character-editor");
  }, []);

  const handleBackFromEditor = useCallback(() => {
    setScreen("start");
    setEditingPlayerIndex(null);
  }, []);

  const handleSaveCharacter = useCallback((index: number, data: SaveCharacterPayload) => {
    updatePlayer(index, {
      name: data.name,
      characterIndex: data.characterIndex,
      appearance: data.appearance,
    });
    setScreen("start");
    setEditingPlayerIndex(null);
  }, [updatePlayer]);

  const handleStart = useCallback(() => {
    const preparedPlayers = buildPreparedPlayers(players);
    clearStartDraftPlayers();
    clearGameState();
    savePlayers(preparedPlayers);
    router.push("/round/1/");
  }, [router, players]);

  const handleAddPlayer = useCallback(() => {
    setPlayers((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev;
      return [...prev, { name: "", key: "" }];
    });
  }, []);

  const handleRemovePlayer = useCallback((index: number) => {
    setPlayers((prev) => {
      if (prev.length <= MIN_PLAYERS) return prev;
      return prev.filter((_, i) => i !== index);
    });
    setEditingPlayerIndex((prev) => {
      if (prev === null) return null;
      if (prev === index) return null;
      if (prev > index) return prev - 1;
      return prev;
    });

    setScreen("start");
  }, []);

  const validationErrors = useMemo(() => validateStartPlayers(players), [players]);
  const canStartGame = validationErrors.length === 0;

  return {
    screen,
    players,
    editingPlayerIndex,
    validationErrors,
    canStartGame,
    handleNameChange,
    handleKeyChange,
    handleProfileClick,
    handleBackFromEditor,
    handleSaveCharacter,
    handleStart,
    handleAddPlayer,
    handleRemovePlayer,
  };
}
