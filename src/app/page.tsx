"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar"; 
import PlayerCard from "@/components/start/PlayerCard";
import AddPlayerButton from "@/components/start/AddPlayerButton";
import StartGameButton from "@/components/start/StartGameButton";
import CharacterEditorScreen from "@/components/start/CharacterEditorScreen";
import { clearGameState, savePlayers } from "@/lib/storage/gameStorage";
import type { CharacterAppearance } from "@/types/character";
import {
  buildPreparedPlayers,
  INITIAL_PLAYERS,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  MIN_PLAYERS,
  Screen,
  type StartPlayer,
  validateStartPlayers,
} from "@/features/start/model/playerSetup";

export default function StartPage() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("start");
  const [editingPlayerIndex, setEditingPlayerIndex] = useState<number | null>(null);
  const [players, setPlayers] = useState<StartPlayer[]>(() => [...INITIAL_PLAYERS]);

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

  const handleSaveCharacter = useCallback((index: number, data: { name: string; characterIndex: number; appearance: CharacterAppearance }) => {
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

  const validationErrors = useMemo(() => validateStartPlayers(players), [players]);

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
                  appearance={player.appearance}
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
            initialAppearance={players[editingPlayerIndex]?.appearance}
            onBack={handleBackFromEditor}
            onSave={(data) => handleSaveCharacter(editingPlayerIndex, data)}
          />
        )}
      </main>
    </div>
  );
}
