"use client";

import React, { useCallback } from "react";
import CharacterPreview from "@/components/start/CharacterPreview";
import {
  AVATAR_BUTTON_CLASS,
  CARD_CLASS,
  formatKeyLabel,
  getPressedKey,
  INPUT_BASE_CLASS,
} from "@/components/start/playerCardModel";
import { DEFAULT_APPEARANCE, type CharacterAppearance } from "@/types/character";

export type PlayerCardProps = {
  name: string;
  keyLabel: string;
  onNameChange: (value: string) => void;
  onKeyChange: (key: string) => void;
  onProfileClick: () => void;
  onRemove?: () => void;
  canRemove?: boolean;
  appearance?: CharacterAppearance;
};

export default function PlayerCard({
  name,
  keyLabel,
  onNameChange,
  onKeyChange,
  onProfileClick,
  onRemove,
  canRemove = false,
  appearance,
}: PlayerCardProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      onKeyChange(getPressedKey(e));
    },
    [onKeyChange]
  );

  return (
    <article
      className={CARD_CLASS}
      style={{
        width: "100%",
        maxWidth: "140px",
        minWidth: "var(--card-min-width)",
        minHeight: "var(--card-min-height)",
        padding: "var(--card-padding)",
        backgroundColor: "var(--color-background-light)",
      }}
    >
      <button
        type="button"
        onClick={onProfileClick}
        className={AVATAR_BUTTON_CLASS}
        style={{
          width: "var(--card-avatar-size)",
          height: "var(--card-avatar-size)",
        }}
        aria-label="Редактор персонажа"
      >
        <CharacterPreview appearance={appearance ?? DEFAULT_APPEARANCE} size={170} />
      </button>

      <div className="flex flex-col items-center gap-1.5 w-full">
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Имя"
          className={[
            INPUT_BASE_CLASS,
            "text-white placeholder-white/50",
            "focus:border-transparent",
          ].join(" ")}
          style={{ fontSize: "var(--card-input-font-size)" }}
          maxLength={20}
          aria-label="Имя игрока"
        />
        <input
          type="text"
          value={formatKeyLabel(keyLabel)}
          onKeyDown={handleKeyDown}
          readOnly
          placeholder="Клавиша"
          className={[
            INPUT_BASE_CLASS,
            "text-white/90 placeholder-white/50 cursor-pointer",
          ].join(" ")}
          style={{ fontSize: "var(--card-input-font-size)" }}
          aria-label="Клавиша для ответа"
        />
      </div>
      {canRemove && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="mt-1 px-3 py-1 rounded-lg border border-(--color-border) text-white/85 hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
          style={{ fontSize: "var(--card-input-font-size)" }}
          aria-label="Удалить игрока"
        >
          Удалить
        </button>
      )}
    </article>
  );
}
