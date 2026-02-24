"use client";

import React, { Suspense } from "react";
import Navbar from "@/components/ui/Navbar";
import CharacterEditorScreen from "@/components/start/CharacterEditorScreen";
import StartScreenSection from "@/components/start/StartScreenSection";
import DevStartPanel from "@/components/dev/DevStartPanel";
import useStartPageModel from "@/features/start/model/useStartPageModel";
import { useDevMode } from "@/features/dev/model/DevModeProvider";

const MAIN_STYLE: React.CSSProperties = {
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
};

function StartPageContent() {
  const { isDevMode } = useDevMode();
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
      style={{ backgroundColor: "var(--color-page-background)" }}
    >
      <Navbar
        title={navbarTitleByScreen[screen]}
        leftLabel="Твоя игра"
        showRightIcons
      />
      <main
        className="w-full flex flex-col items-center overflow-hidden"
        style={MAIN_STYLE}
      >
        {screen === "start" && (
          <StartScreenSection
            players={players}
            validationErrors={validationErrors}
            canStartGame={canStartGame}
            onNameChange={handleNameChange}
            onKeyChange={handleKeyChange}
            onProfileClick={handleProfileClick}
            onPresetSelect={handlePresetSelect}
            onRemove={handleRemovePlayer}
            onAddPlayer={handleAddPlayer}
            onStart={handleStart}
          />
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
      {isDevMode && <DevStartPanel />}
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
        style={MAIN_STYLE}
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
