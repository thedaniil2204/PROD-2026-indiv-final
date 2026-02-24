"use client";

import React, { useCallback } from "react";
import Image from "next/image";
import PlayerAvatar from "@/components/start/PlayerAvatar";
import {
  AVATAR_BUTTON_CLASS,
  CARD_CLASS,
  formatKeyLabel,
  getPressedKey,
  INPUT_BASE_CLASS,
} from "@/components/start/playerCardModel";
import { CARD_BACKGROUND_CLASSES, type AvatarSource, type CardCustomization } from "@/types/character";
import { PRESET_AVATAR_URLS } from "@/lib/game/presetAvatars";

export type PlayerCardProps = {
  name: string;
  keyLabel: string;
  onNameChange: (value: string) => void;
  onKeyChange: (key: string) => void;
  onProfileClick: () => void;
  /** Смена аватара пресетом прямо на экране подготовки (соответствует ТЗ). */
  onPresetSelect?: (presetIndex: number) => void;
  onRemove?: () => void;
  canRemove?: boolean;
  avatarSource?: AvatarSource | null;
  cardCustomization?: CardCustomization | null;
};

export default function PlayerCard({
  name,
  keyLabel,
  onNameChange,
  onKeyChange,
  onProfileClick,
  onPresetSelect,
  onRemove,
  canRemove = false,
  avatarSource,
  cardCustomization,
}: PlayerCardProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      onKeyChange(getPressedKey(e));
    },
    [onKeyChange]
  );

  const bgClass = cardCustomization ? CARD_BACKGROUND_CLASSES[cardCustomization.cardBackground] : "card-bg-dark";
  const avatarFrame = cardCustomization?.avatarFrame ?? "default";

  return (
    <article
      className={`${CARD_CLASS} ${bgClass}`}
      style={{
        width: "100%",
        maxWidth: "140px",
        minWidth: "var(--card-min-width)",
        minHeight: "var(--card-min-height)",
        padding: "var(--card-padding)",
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
        <PlayerAvatar avatarSource={avatarSource} size={170} avatarFrame={avatarFrame} />
      </button>

      {onPresetSelect && (
        <div className="flex flex-col items-center gap-1 w-full">
          <span className="text-white/70" style={{ fontSize: "var(--font-size-h7)" }}>
            Выбрать аватар
          </span>
          <div className="flex flex-wrap justify-center gap-1">
            {PRESET_AVATAR_URLS.map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPresetSelect(index);
                }}
                className={`rounded-md overflow-hidden flex items-center justify-center transition-colors border-2 ${
                  avatarSource?.type === "preset" && avatarSource.presetIndex === index
                    ? "border-(--color-accent) ring-1 ring-(--color-accent)/50"
                    : "border-transparent hover:border-(--color-border)"
                }`}
                style={{ width: 28, height: 28 }}
                aria-label={`Аватар ${index + 1}`}
              >
                <Image src={url} alt="" width={28} height={28} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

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
