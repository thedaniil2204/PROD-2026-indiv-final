"use client";

import React, { useState, useCallback, useRef } from "react";
import Image from "next/image";
import PlayerAvatar from "@/components/start/PlayerAvatar";
import { IconActionButton } from "@/components/start/CharacterEditorParts";
import CharacterAppearanceControls from "@/components/start/editor/CharacterAppearanceControls";
import CardCustomizationControls from "@/components/start/editor/CardCustomizationControls";
import {
  CARD_BACKGROUND_CLASSES,
  DEFAULT_APPEARANCE,
  DEFAULT_CARD_CUSTOMIZATION,
  type AvatarSource,
  type CardCustomization,
  type CharacterAppearance,
} from "@/types/character";
import { PRESET_AVATAR_URLS } from "@/lib/game/presetAvatars";
import { compressImageFile, ACCEPTED_IMAGE_TYPES } from "@/lib/game/avatarUpload";

export type CharacterEditorData = {
  name: string;
  characterIndex: number;
  appearance: CharacterAppearance;
  avatarSource: AvatarSource;
  cardCustomization: CardCustomization;
};

/** По умолчанию — простой пресет (первый), чтобы соответствовать формулировке ТЗ. */
function getInitialAvatarSource(
  initialAvatarSource?: AvatarSource | null,
  initialAppearance?: CharacterAppearance | null
): AvatarSource {
  if (initialAvatarSource) return initialAvatarSource;
  return { type: "preset", presetIndex: 0 };
}

type CharacterEditorScreenProps = {
  playerName: string;
  initialCharacterIndex?: number;
  initialAppearance?: CharacterAppearance;
  initialAvatarSource?: AvatarSource | null;
  initialCardCustomization?: CardCustomization | null;
  onBack: () => void;
  onSave?: (data: CharacterEditorData) => void;
};

export default function CharacterEditorScreen({
  playerName,
  initialCharacterIndex = 0,
  initialAppearance = DEFAULT_APPEARANCE,
  initialAvatarSource,
  initialCardCustomization,
  onBack,
  onSave,
}: CharacterEditorScreenProps) {
  const [name, setName] = useState(playerName);
  const [avatarSource, setAvatarSource] = useState<AvatarSource>(() =>
    getInitialAvatarSource(initialAvatarSource, initialAppearance)
  );
  const [appearance, setAppearance] = useState<CharacterAppearance>(
    avatarSource.type === "editor" ? avatarSource.appearance : initialAppearance
  );
  const [cardCustomization, setCardCustomization] = useState<CardCustomization>(
    initialCardCustomization ?? DEFAULT_CARD_CUSTOMIZATION
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleConfirm = useCallback(() => {
    const source: AvatarSource =
      avatarSource.type === "editor"
        ? { type: "editor", appearance: avatarSource.appearance }
        : avatarSource;
    const savedAppearance = source.type === "editor" ? source.appearance : appearance;
    onSave?.({
      name,
      characterIndex: source.type === "preset" ? source.presetIndex : initialCharacterIndex,
      appearance: savedAppearance,
      avatarSource: source,
      cardCustomization,
    });
    onBack();
  }, [name, avatarSource, appearance, cardCustomization, initialCharacterIndex, onSave, onBack]);

  const handlePresetSelect = useCallback((index: number) => {
    setAvatarSource({ type: "preset", presetIndex: index });
  }, []);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      compressImageFile(file)
        .then((dataUrl) => {
          setAvatarSource({ type: "custom", dataUrl });
        })
        .catch(() => {});
      e.target.value = "";
    },
    []
  );

  const handleSelectEditor = useCallback(() => {
    setAvatarSource({ type: "editor", appearance });
  }, [appearance]);

  const currentAppearance = avatarSource.type === "editor" ? avatarSource.appearance : appearance;
  const previewSource: AvatarSource =
    avatarSource.type === "editor" ? { type: "editor", appearance: currentAppearance } : avatarSource;
  const cardBgClass = CARD_BACKGROUND_CLASSES[cardCustomization.cardBackground];
  const avatarFrame = cardCustomization.avatarFrame;

  return (
    <div
      className="flex gap-6 w-full overflow-hidden flex-1 flex-col lg:flex-row"
      style={{ padding: "var(--content-margin)", minHeight: 0 }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        onChange={handleFileChange}
        className="hidden"
        aria-hidden
      />
      <div className="flex flex-col items-center gap-4 shrink-0" style={{ minWidth: 280 }}>
        <article
          className={`flex flex-col items-center justify-center rounded-xl border border-(--color-border) overflow-hidden p-3 ${cardBgClass}`}
          style={{ width: 240, minHeight: 260 }}
        >
          <PlayerAvatar avatarSource={previewSource} size={200} avatarFrame={avatarFrame} />
        </article>
        <div className="flex flex-col gap-2 w-full max-w-[240px]">
          <label className="text-left font-medium" style={{ color: "var(--color-text)", fontSize: "var(--font-size-h7)" }}>
            Имя
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Введите имя"
            className="flex-1 px-3 py-2 rounded-lg border border-(--color-border) bg-transparent text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-(--color-accent)"
            style={{ fontSize: "var(--font-size-h7)" }}
            maxLength={20}
            aria-label="Имя персонажа"
          />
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

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <h3 className="text-white/90 mb-2" style={{ fontSize: "var(--font-size-h6)" }}>
          Персонажи игроков
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
          {PRESET_AVATAR_URLS.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => handlePresetSelect(index)}
              className={`rounded-lg border-2 overflow-hidden flex items-center justify-center transition-colors ${
                avatarSource.type === "preset" && avatarSource.presetIndex === index
                  ? "border-(--color-accent) ring-2 ring-(--color-accent)/50"
                  : "border-(--color-border) hover:border-(--color-accent)/70"
              }`}
              style={{ aspectRatio: "1", maxWidth: 80 }}
              aria-label={`Аватар ${index + 1}`}
            >
              <Image src={url} alt="" width={64} height={64} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            onClick={handleUploadClick}
            className="px-3 py-2 rounded-lg border border-(--color-border) bg-(--color-background-dark) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors"
            style={{ fontSize: "var(--card-input-font-size)" }}
          >
            Загрузить своё фото
          </button>
          <button
            type="button"
            onClick={handleSelectEditor}
            className={`px-3 py-2 rounded-lg border-2 transition-colors ${
              avatarSource.type === "editor"
                ? "border-(--color-accent) bg-(--color-accent)/20"
                : "border-(--color-border) bg-(--color-background-dark) text-white hover:border-(--color-accent)/70"
            }`}
            style={{ fontSize: "var(--card-input-font-size)" }}
          >
            Настроить персонажа
          </button>
        </div>

        {avatarSource.type === "editor" && (
          <CharacterAppearanceControls
            appearance={avatarSource.appearance}
            onChange={(next) => setAvatarSource({ type: "editor", appearance: next })}
          />
        )}

        <h3 className="text-white/90 mb-2 mt-2" style={{ fontSize: "var(--font-size-h6)" }}>
          Настройка карточки
        </h3>
        <CardCustomizationControls value={cardCustomization} onChange={setCardCustomization} />
      </div>
    </div>
  );
}
