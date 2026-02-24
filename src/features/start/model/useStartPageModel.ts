"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { clearGameState, savePlayers } from "@/lib/storage/gameStorage";
import {
  clearStartDraftPlayers,
  saveStartDraftPlayers,
} from "@/lib/storage/startDraftStorage";
import type { AvatarSource, CardCustomization, CharacterAppearance } from "@/types/character";
import {
  buildPreparedPlayers,
  MAX_PLAYERS,
  MIN_PLAYERS,
  Screen,
  type StartPlayer,
  validateStartPlayers,
} from "@/features/start/model/playerSetup";
import { DEFAULT_CARD_CUSTOMIZATION } from "@/types/character";
import { getInitialStartPlayers, getResumeRoute } from "@/features/start/model/useStartPageModel.helpers";

type SaveCharacterPayload = {
  name: string;
  characterIndex: number;
  appearance: CharacterAppearance;
  avatarSource: AvatarSource;
  cardCustomization: CardCustomization;
};

const SKIP_RESUME_PARAM = "skipResume";

export default function useStartPageModel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [screen, setScreen] = useState<Screen>("start");
  const [editingPlayerIndex, setEditingPlayerIndex] = useState<number | null>(null);
  const [players, setPlayers] = useState<StartPlayer[]>(getInitialStartPlayers);
  const hasRunResumeCheck = useRef(false);

  useEffect(() => {
    saveStartDraftPlayers(players);
  }, [players]);

  useEffect(() => {
    if (hasRunResumeCheck.current) return;
    hasRunResumeCheck.current = true;
    const skipResume = searchParams.get(SKIP_RESUME_PARAM) === "1";
    if (skipResume) {
      router.replace("/");
      return;
    }
    const route = getResumeRoute();
    if (route) router.replace(route);
  }, [router, searchParams]);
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
      avatarSource: data.avatarSource,
      cardCustomization: data.cardCustomization,
    });
    setScreen("start");
    setEditingPlayerIndex(null);
  }, [updatePlayer]);

  const handlePresetSelect = useCallback(
    (playerIndex: number, presetIndex: number) => {
      updatePlayer(playerIndex, { avatarSource: { type: "preset", presetIndex } });
    },
    [updatePlayer]
  );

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
      return [
        ...prev,
        {
          name: "",
          key: "",
          avatarSource: { type: "preset" as const, presetIndex: 0 },
          cardCustomization: DEFAULT_CARD_CUSTOMIZATION,
        },
      ];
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
    handlePresetSelect,
    handleStart,
    handleAddPlayer,
    handleRemovePlayer,
  };
}
