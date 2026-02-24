"use client";

import React, { Suspense } from "react";
import Navbar from "@/components/ui/Navbar";
import PlayerCard from "@/components/start/PlayerCard";
import AddPlayerButton from "@/components/start/AddPlayerButton";
import StartGameButton from "@/components/start/StartGameButton";
import CharacterEditorScreen from "@/components/start/CharacterEditorScreen";
import useStartPageModel from "@/features/start/model/useStartPageModel";
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
} from "@/features/start/model/playerSetup";

function StartPageContent() {
  const {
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
  } = useStartPageModel();

  const navbarTitleByScreen: Record<"start" | "character-editor", string> = {
    start: "Подготовка игры",
    "character-editor": "Редактор персонажа",
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{
        backgroundColor: "var(--color-page-background)",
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
                  onPresetSelect={(presetIndex) => handlePresetSelect(index, presetIndex)}
                  onRemove={() => handleRemovePlayer(index)}
                  canRemove={players.length > MIN_PLAYERS}
                  avatarSource={player.avatarSource}
                  cardCustomization={player.cardCustomization}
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
            initialAvatarSource={players[editingPlayerIndex]?.avatarSource}
            initialCardCustomization={players[editingPlayerIndex]?.cardCustomization}
            onBack={handleBackFromEditor}
            onSave={(data) => handleSaveCharacter(editingPlayerIndex, data)}
          />
        )}
      </main>
    </div>
  );
}

function StartPageFallback() {
  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{ backgroundColor: "var(--color-page-background)" }}
    >
      <Navbar title="Подготовка игры" leftLabel="Твоя игра" showRightIcons />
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
        <p className="text-white/80">Загрузка...</p>
      </main>
    </div>
  );
}

export default function StartPage() {
  return (
    <Suspense fallback={<StartPageFallback />}>
      <StartPageContent />
    </Suspense>
  );
}
