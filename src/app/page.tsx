"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar"; 
import PlayerCard from "@/components/start/PlayerCard";
import AddPlayerButton from "@/components/start/AddPlayerButton";
import StartGameButton from "@/components/start/StartGameButton";
import CharacterEditorScreen from "@/components/start/CharacterEditorScreen";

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

export default function StartPage() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("start");
  const [editingPlayerIndex, setEditingPlayerIndex] = useState<number | null>(null);
  const [players, setPlayers] = useState<Player[]>(() => [...INITIAL_PLAYERS]);

  const handleNameChange = useCallback((index: number, value: string) => {
    setPlayers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], name: value };
      return next;
    });
  }, []);

  const handleKeyChange = useCallback((index: number, key: string) => {
    setPlayers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], key };
      return next;
    });
  }, []);

  const handleProfileClick = useCallback((index: number) => {
    setEditingPlayerIndex(index);
    setScreen("character-editor");
  }, []);

  const handleBackFromEditor = useCallback(() => {
    setScreen("start");
    setEditingPlayerIndex(null);
  }, []);

  const handleSaveCharacter = useCallback((index: number, data: { name: string; characterIndex: number }) => {
    setPlayers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], name: data.name, characterIndex: data.characterIndex };
      return next;
    });
    setScreen("start");
    setEditingPlayerIndex(null);
  }, []);

  const handleStart = useCallback(() => {
    router.push("/round/1");
  }, [router]);

  const handleAddPlayer = useCallback(() => {
    // TODO: добавить игрока (если экстра «настройка числа игроков»)
  }, []);

  const navbarTitle =
    screen === "start" ? "Подготовка игры" : screen === "character-editor" ? "Редактор персонажа" : "Твоя игра";

  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{
        backgroundColor: "var(--color-background-light)",
      }}
    >
      <Navbar
        title={navbarTitle}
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
              style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
            >
              {players.map((player, index) => (
                <PlayerCard
                  key={index}
                  name={player.name}
                  keyLabel={player.key}
                  onNameChange={(value) => handleNameChange(index, value)}
                  onKeyChange={(key) => handleKeyChange(index, key)}
                  onProfileClick={() => handleProfileClick(index)}
                />
              ))}
            </div>

            <AddPlayerButton onClick={handleAddPlayer} />

            <StartGameButton onClick={handleStart} />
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
