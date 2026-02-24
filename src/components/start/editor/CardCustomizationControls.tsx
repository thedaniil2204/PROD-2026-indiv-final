import React from "react";
import {
  AVATAR_FRAME_LABELS,
  AVATAR_FRAME_OPTIONS,
  CARD_BACKGROUND_LABELS,
  CARD_BACKGROUND_OPTIONS,
  type CardCustomization,
} from "@/types/character";

type CardCustomizationControlsProps = {
  value: CardCustomization;
  onChange: (value: CardCustomization) => void;
};

export default function CardCustomizationControls({
  value,
  onChange,
}: CardCustomizationControlsProps) {
  return (
    <div className="w-full max-w-[600px] mx-auto mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
      <label className="flex flex-col gap-1 text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
        Рамка аватара
        <select
          value={value.avatarFrame}
          onChange={(e) =>
            onChange({ ...value, avatarFrame: e.target.value as CardCustomization["avatarFrame"] })
          }
          className="px-3 py-2 rounded-lg border border-(--color-border) bg-(--color-background-dark) text-white"
        >
          {AVATAR_FRAME_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {AVATAR_FRAME_LABELS[opt]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
        Фон карточки
        <select
          value={value.cardBackground}
          onChange={(e) =>
            onChange({ ...value, cardBackground: e.target.value as CardCustomization["cardBackground"] })
          }
          className="px-3 py-2 rounded-lg border border-(--color-border) bg-(--color-background-dark) text-white"
        >
          {CARD_BACKGROUND_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {CARD_BACKGROUND_LABELS[opt]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
