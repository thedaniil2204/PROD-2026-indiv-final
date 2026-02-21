"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { clearGameState, savePlayers } from "@/lib/storage/gameStorage";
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
  const [players, setPlayers] = useState<StartPlayer[]>(() => {
    const savedPlayers = loadStartDraftPlayers();
    if (!savedPlayers) return [...INITIAL_PLAYERS];
    if (savedPlayers.length < MIN_PLAYERS || savedPlayers.length > MAX_PLAYERS) return [...INITIAL_PLAYERS];
    return savedPlayers;
  });

  useEffect(() => {
    saveStartDraftPlayers(players);
  }, [players]);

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
    router.push("/round/1");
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
