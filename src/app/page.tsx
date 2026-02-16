"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar"; 
import PlayerCard from "@/components/start/PlayerCard";
import AddPlayerButton from "@/components/start/AddPlayerButton";
import StartGameButton from "@/components/start/StartGameButton";
import CharacterEditorScreen from "@/components/start/CharacterEditorScreen";
import { clearGameState, savePlayers } from "@/lib/storage/gameStorage";

export type Screen = "start" | "character-editor";

export type Player = {
  name: string;
  key: string;
  characterIndex?: number;
};

const INITIAL_PLAYERS: Player[] = [
  { name: "", key: "" },
  { name: "", key: "" },
  { name: "", key: "" },
];
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 6;
const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 20;
const SPACE_KEY_TOKEN = "__SPACE_KEY__";

export default function StartPage() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("start");
  const [editingPlayerIndex, setEditingPlayerIndex] = useState<number | null>(null);
  const [players, setPlayers] = useState<Player[]>(() => [...INITIAL_PLAYERS]);

  const updatePlayer = useCallback((index: number, patch: Partial<Player>) => {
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

  const handleSaveCharacter = useCallback((index: number, data: { name: string; characterIndex: number }) => {
    updatePlayer(index, { name: data.name, characterIndex: data.characterIndex });
    setScreen("start");
    setEditingPlayerIndex(null);
  }, [updatePlayer]);

  const handleStart = useCallback(() => {
    const preparedPlayers = players.map((player, index) => ({
      id: `p${index + 1}`,
      name: player.name.trim() || `Игрок ${index + 1}`,
      score: 0,
    }));
    clearGameState();
    savePlayers(preparedPlayers);
    router.push("/round/1");
  }, [router, players]);

  const handleAddPlayer = useCallback(() => {
    setPlayers((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev;
      return [...prev, {name: "", key: ""}];
    });
  }, []);

  const handleRemovePlayer = useCallback((index: number) => {
      setPlayers((prev) => {
        if (prev.length <= MIN_PLAYERS ) return prev;
        return prev.filter((_, i) => i !== index);
      });

      setEditingPlayerIndex((prev) => {
        if (prev === null) return null;
        if (prev === index) return null;     
        if (prev > index) return prev - 1;    
    return prev;
      })

      setScreen("start");
  }, []);

  const validationErrors = useMemo(() => {
    const errors: string[] = [];

    if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
      errors.push(`Количество игроков должно быть от ${MIN_PLAYERS} до ${MAX_PLAYERS}.`);
    }

    const trimmedNames = players.map((player) => player.name.trim());
    const keys = players.map((player) => player.key);

    const hasEmptyName = trimmedNames.some((name) => name.length === 0);
    if (hasEmptyName) {
      errors.push("Заполните имя каждого игрока.");
    }

    const hasShortName = trimmedNames.some((name) => name.length > 0 && name.length < MIN_NAME_LENGTH);
    if (hasShortName) {
      errors.push(`Имя игрока должно содержать минимум ${MIN_NAME_LENGTH} символа.`);
    }

    const hasTooLongName = trimmedNames.some((name) => name.length > MAX_NAME_LENGTH);
    if (hasTooLongName) {
      errors.push(`Имя игрока не должно превышать ${MAX_NAME_LENGTH} символов.`);
    }

    const hasEmptyKey = keys.some((key) => key.length === 0);
    if (hasEmptyKey) {
      errors.push("Назначьте клавишу ответа каждому игроку.");
    }

    const normalizedNameSet = new Set(trimmedNames.map((name) => name.toLowerCase()).filter(Boolean));
    if (normalizedNameSet.size !== trimmedNames.filter(Boolean).length) {
      errors.push("Имена игроков должны быть уникальными.");
    }

    const normalizedKeys = keys
      .map((key) => (key === " " ? SPACE_KEY_TOKEN : key.trim()))
      .filter(Boolean);
    if (new Set(normalizedKeys).size !== normalizedKeys.length) {
      errors.push("Клавиши игроков должны быть уникальными.");
    }

    return errors;
  }, [players]);

  const canStartGame = validationErrors.length === 0;

  const navbarTitleByScreen: Record<Screen, string> = {
    start: "Подготовка игры",
    "character-editor": "Редактор персонажа",
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{
        backgroundColor: "var(--color-background-light)",
      }}
    >
      <Navbar
        title={navbarTitleByScreen[screen]}
        leftLabel="Твоя игра"
        showRightIcons
      />
      <main
        className="w-full flex flex-col items-center overflow-hidden"
        style={{
          maxWidth: "var(--content-max-width)",
          minHeight: "var(--content-min-height)",
          marginTop: "var(--content-margin)",
          marginBottom: "var(--content-margin)",
          marginLeft: "var(--content-margin)",
          marginRight: "var(--content-margin)",
          padding: "var(--content-margin)",
          backgroundColor: "var(--color-background-dark)",
          borderWidth: "var(--border-size)",
          borderColor: "var(--color-border)",
          borderRadius: "var(--radius-normal)",
          borderStyle: "solid",
        }}
      >
        {screen === "start" && (
          <section className="flex flex-col items-center gap-8 w-full">
            <div
              className="grid gap-4 w-full justify-items-center"
              style={{ gridTemplateColumns: `repeat(${Math.min(players.length, 3)}, 1fr)` }}
            >
              {players.map((player, index) => (
                <PlayerCard
                  key={index}
                  name={player.name}
                  keyLabel={player.key}
                  onNameChange={(value) => handleNameChange(index, value)}
                  onKeyChange={(key) => handleKeyChange(index, key)}
                  onProfileClick={() => handleProfileClick(index)}
                  onRemove={() => handleRemovePlayer(index)}
                  canRemove={players.length > MIN_PLAYERS}
                />
              ))}
            </div>

            <AddPlayerButton onClick={handleAddPlayer} disabled={players.length >= MAX_PLAYERS} />

            {validationErrors.length > 0 && (
              <div className="w-full max-w-xl rounded-xl border border-(--color-border) bg-(--color-background-light) px-4 py-3 text-white/85">
                {validationErrors.map((error) => (
                  <p key={error} style={{ fontSize: "var(--card-input-font-size)" }}>
                    {error}
                  </p>
                ))}
              </div>
            )}

            <StartGameButton onClick={handleStart} disabled={!canStartGame} />
          </section>
        )}

        {screen === "character-editor" && editingPlayerIndex !== null && (
          <CharacterEditorScreen
            playerName={players[editingPlayerIndex]?.name ?? ""}
            initialCharacterIndex={players[editingPlayerIndex]?.characterIndex ?? 0}
            onBack={handleBackFromEditor}
            onSave={(data) => handleSaveCharacter(editingPlayerIndex, data)}
          />
        )}
      </main>
    </div>
  );
}
