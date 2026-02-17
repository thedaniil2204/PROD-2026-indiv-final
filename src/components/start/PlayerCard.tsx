"use client";

import React, { useCallback } from "react";
import CharacterPreview from "@/components/start/CharacterPreview";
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

function formatKeyLabel(key: string): string {
  if (key === " ") return "Пробел";
  return key || "";
}

function getPressedKey(event: React.KeyboardEvent<HTMLInputElement>): string {
  if (event.key.length === 1) return event.key;
  if (event.code === "Space") return " ";
  return event.key;
}

const CARD_CLASS = [
  "flex flex-col items-center gap-3 rounded-xl",
  "border border-(--color-border) transition-colors",
  "hover:border-(--color-accent)/50 cursor-default",
].join(" ");

const AVATAR_BUTTON_CLASS = [
  "rounded-lg border-2 border-(--color-border)",
  "flex items-center justify-center cursor-pointer",
  "hover:border-(--color-accent) hover:bg-white/5 transition-colors",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent) shrink-0",
].join(" ");

const INPUT_BASE_CLASS = [
  "w-full px-2 py-1.5 rounded-lg border border-(--color-border)",
  "bg-transparent text-center",
  "focus:outline-none focus:ring-2 focus:ring-(--color-accent)",
].join(" ");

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
          className="mt-1 px-3 py-1 rounded-lg border border-(--color-border) text-white/85 hover:border-(--color-accent) hover:bg-white/5 transition-colors"
          style={{ fontSize: "var(--card-input-font-size)" }}
          aria-label="Удалить игрока"
        >
          Удалить
        </button>
      )}
    </article>
  );
}
