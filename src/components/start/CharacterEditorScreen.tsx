"use client";

import React, { useState, useCallback } from "react";
import Image from "next/image";

const CHARACTER_OPTIONS_COUNT = 12;
const PLAYER_ICON_SRC = "/fi_user.svg";

function PlayerIcon({ size = 40 }: { size?: number }) {
  return (
    <Image
      src={PLAYER_ICON_SRC}
      alt=""
      width={size}
      height={size}
      className="shrink-0"
      aria-hidden
    />
  );
}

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
            "flex items-center justify-center rounded-xl border-2 border-[var(--color-border)]",
            "bg-[var(--color-background-dark)]",
          ].join(" ")}
          style={{
            width: 240,
            height: 240,
            borderColor: "var(--color-border)",
          }}
        >
          <PlayerIcon size={120} />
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
                "flex-1 px-3 py-2 rounded-lg border border-[var(--color-border)]",
                "bg-transparent text-white placeholder-white/50",
                "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]",
              ].join(" ")}
              style={{ fontSize: "var(--font-size-h7)" }}
              maxLength={20}
              aria-label="Имя персонажа"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className={[
              "flex items-center justify-center rounded-full border-2 border-[var(--color-border)]",
              "bg-[var(--color-background-dark)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)]/20",
              "transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]",
            ].join(" ")}
            style={{
              width: 56,
              height: 56,
              color: "var(--color-text)",
            }}
            aria-label="Отмена"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={[
              "flex items-center justify-center rounded-full border-2 border-[var(--color-border)]",
              "bg-[var(--color-background-dark)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)]/20",
              "transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]",
            ].join(" ")}
            style={{
              width: 56,
              height: 56,
              color: "var(--color-text)",
            }}
            aria-label="Сохранить"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>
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
            <button
              key={index}
              type="button"
              onClick={() => setSelectedCharacterIndex(index)}
              className={[
                "flex items-center justify-center rounded-xl border-2 transition-colors",
                "hover:border-[var(--color-accent)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]",
                selectedCharacterIndex === index
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10"
                  : "border-[var(--color-border)] bg-[var(--color-background-dark)]",
              ].join(" ")}
              aria-label={`Персонаж ${index + 1}`}
              aria-pressed={selectedCharacterIndex === index}
            >
              <PlayerIcon size={48} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
