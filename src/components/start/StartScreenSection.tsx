"use client";

import React from "react";
import PlayerCard from "@/components/start/PlayerCard";
import AddPlayerButton from "@/components/start/AddPlayerButton";
import StartGameButton from "@/components/start/StartGameButton";
import { MAX_PLAYERS, MIN_PLAYERS } from "@/features/start/model/playerSetup";
import type { StartPlayer } from "@/features/start/model/playerSetup";

export type StartScreenSectionProps = {
  players: StartPlayer[];
  validationErrors: string[];
  canStartGame: boolean;
  onNameChange: (index: number, value: string) => void;
  onKeyChange: (index: number, key: string) => void;
  onProfileClick: (index: number) => void;
  onPresetSelect: (index: number, presetIndex: number) => void;
  onRemove: (index: number) => void;
  onAddPlayer: () => void;
  onStart: () => void;
};

export default function StartScreenSection({
  players,
  validationErrors,
  canStartGame,
  onNameChange,
  onKeyChange,
  onProfileClick,
  onPresetSelect,
  onRemove,
  onAddPlayer,
  onStart,
}: StartScreenSectionProps) {
  return (
    <section className="flex flex-col items-center gap-8 w-full">
      <div
        data-onboarding="player-cards"
        className="grid gap-4 w-full justify-items-center"
        style={{ gridTemplateColumns: `repeat(${Math.min(players.length, 3)}, 1fr)` }}
      >
        {players.map((player, index) => (
          <PlayerCard
            key={index}
            name={player.name}
            keyLabel={player.key}
            onNameChange={(value) => onNameChange(index, value)}
            onKeyChange={(key) => onKeyChange(index, key)}
            onProfileClick={() => onProfileClick(index)}
            onPresetSelect={(presetIndex) => onPresetSelect(index, presetIndex)}
            onRemove={() => onRemove(index)}
            canRemove={players.length > MIN_PLAYERS}
            avatarSource={player.avatarSource}
            cardCustomization={player.cardCustomization}
          />
        ))}
      </div>

      <div data-onboarding="add-player">
        <AddPlayerButton onClick={onAddPlayer} disabled={players.length >= MAX_PLAYERS} />
      </div>

      {validationErrors.length > 0 && (
        <div className="w-full max-w-xl rounded-xl border border-(--color-border) bg-(--color-background-light) px-4 py-3 text-white/85">
          {validationErrors.map((error) => (
            <p key={error} style={{ fontSize: "var(--card-input-font-size)" }}>
              {error}
            </p>
          ))}
        </div>
      )}

      <div data-onboarding="start-game">
        <StartGameButton onClick={onStart} disabled={!canStartGame} />
      </div>
    </section>
  );
}
