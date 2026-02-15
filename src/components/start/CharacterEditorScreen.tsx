"use client";

import React, { useState, useCallback } from "react";
import PlayerAvatarIcon from "@/components/start/PlayerAvatarIcon";
import { CharacterOption, IconActionButton } from "@/components/start/CharacterEditorParts";

const CHARACTER_OPTIONS_COUNT = 12;

export type CharacterEditorData = {
  name: string;
  characterIndex: number;
};

type CharacterEditorScreenProps = {
  playerName: string;
  initialCharacterIndex?: number;
  onBack: () => void;
  onSave?: (data: CharacterEditorData) => void;
};

export default function CharacterEditorScreen({
  playerName,
  initialCharacterIndex = 0,
  onBack,
  onSave,
}: CharacterEditorScreenProps) {
  const [name, setName] = useState(playerName);
  const [selectedCharacterIndex, setSelectedCharacterIndex] = useState(initialCharacterIndex);

  const handleConfirm = useCallback(() => {
    onSave?.({ name, characterIndex: selectedCharacterIndex });
    onBack();
  }, [name, selectedCharacterIndex, onSave, onBack]);

  return (
    <div
      className="flex gap-45 w-full overflow-hidden flex-1"
      style={{
        padding: "var(--content-margin)",
        minHeight: 0,
      }}
    >
      <div
        className={[
          "flex flex-col items-center gap-6 shrink-0",
        ].join(" ")}
        style={{ minWidth: 280 }}
      >
        <div
          className={[
            "flex items-center justify-center rounded-xl border-2 border-(--color-border)",
            "bg-(--color-background-dark)",
          ].join(" ")}
          style={{
            width: 240,
            height: 240,
            borderColor: "var(--color-border)",
          }}
        >
          <PlayerAvatarIcon size={120} />
        </div>

        <div className="flex flex-col gap-2 w-full max-w-[240px]">
          <label className="text-left font-medium" style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}>
            Имя
          </label>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Введите имя"
              className={[
                "flex-1 px-3 py-2 rounded-lg border border-(--color-border)",
                "bg-transparent text-white placeholder-white/50",
                "focus:outline-none focus:ring-2 focus:ring-(--color-accent)",
              ].join(" ")}
              style={{ fontSize: "var(--font-size-h7)" }}
              maxLength={20}
              aria-label="Имя персонажа"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <IconActionButton label="Отмена" onClick={onBack}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </IconActionButton>
          <IconActionButton label="Сохранить" onClick={handleConfirm}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </IconActionButton>
        </div>
      </div>

      <div
        className="flex-1 flex flex-col min-w-0"
        style={{ minHeight: 0 }}
      >
        <div
          className="grid gap-4 w-full h-full max-h-[600px] max-w-[600px] mx-auto"
          style={{
            gridTemplateColumns: "repeat(4, 1fr)",
            gridTemplateRows: "repeat(3, 1fr)",
            gridAutoRows: "1fr",
          }}
        >
          {Array.from({ length: CHARACTER_OPTIONS_COUNT }, (_, index) => (
            <CharacterOption
              key={index}
              index={index}
              isSelected={selectedCharacterIndex === index}
              onSelect={setSelectedCharacterIndex}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
