import React from "react";
import {
  ACCESSORY_LABELS,
  ACCESSORY_OPTIONS,
  AVATAR_BACKGROUND_COLORS,
  HAIR_COLORS,
  HAIR_STYLE_LABELS,
  HAIR_STYLE_OPTIONS,
  OUTFIT_COLORS,
  OUTFIT_STYLE_LABELS,
  OUTFIT_STYLE_OPTIONS,
  SKIN_TONES,
  type CharacterAppearance,
} from "@/types/character";

type CharacterAppearanceControlsProps = {
  appearance: CharacterAppearance;
  onChange: (appearance: CharacterAppearance) => void;
};

export default function CharacterAppearanceControls({
  appearance,
  onChange,
}: CharacterAppearanceControlsProps) {
  return (
    <>
      <div className="w-full max-w-[600px] mx-auto mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
          Тип прически
          <select
            value={appearance.hairStyle}
            onChange={(event) =>
              onChange({ ...appearance, hairStyle: event.target.value as CharacterAppearance["hairStyle"] })
            }
            className="px-3 py-2 rounded-lg border border-(--color-border) bg-(--color-background-dark) text-white"
          >
            {HAIR_STYLE_OPTIONS.map((style) => (
              <option key={style} value={style}>
                {HAIR_STYLE_LABELS[style]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
          Тип одежды
          <select
            value={appearance.outfitStyle}
            onChange={(event) =>
              onChange({ ...appearance, outfitStyle: event.target.value as CharacterAppearance["outfitStyle"] })
            }
            className="px-3 py-2 rounded-lg border border-(--color-border) bg-(--color-background-dark) text-white"
          >
            {OUTFIT_STYLE_OPTIONS.map((style) => (
              <option key={style} value={style}>
                {OUTFIT_STYLE_LABELS[style]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
          Аксессуар
          <select
            value={appearance.accessory}
            onChange={(event) =>
              onChange({ ...appearance, accessory: event.target.value as CharacterAppearance["accessory"] })
            }
            className="px-3 py-2 rounded-lg border border-(--color-border) bg-(--color-background-dark) text-white"
          >
            {ACCESSORY_OPTIONS.map((type) => (
              <option key={type} value={type}>
                {ACCESSORY_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="w-full max-w-[600px] mx-auto mb-4 flex flex-col gap-2">
        <p className="text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
          Цвет кожи
        </p>
        <div className="flex gap-2 flex-wrap">
          {SKIN_TONES.map((tone) => (
            <button
              key={tone}
              type="button"
              onClick={() => onChange({ ...appearance, skinTone: tone })}
              className={`w-8 h-8 rounded-full border-2 ${appearance.skinTone === tone ? "border-(--color-accent)" : "border-(--color-border)"}`}
              style={{ backgroundColor: tone }}
              aria-label={`Тон кожи ${tone}`}
            />
          ))}
        </div>
      </div>

      <div className="w-full max-w-[600px] mx-auto mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <p className="text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
            Цвет волос
          </p>
          <div className="flex gap-2 flex-wrap">
            {HAIR_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => onChange({ ...appearance, hairColor: color })}
                className={`w-8 h-8 rounded-full border-2 ${appearance.hairColor === color ? "border-(--color-accent)" : "border-(--color-border)"}`}
                style={{ backgroundColor: color }}
                aria-label={`Цвет волос ${color}`}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
            Цвет одежды
          </p>
          <div className="flex gap-2 flex-wrap">
            {OUTFIT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => onChange({ ...appearance, outfitColor: color })}
                className={`w-8 h-8 rounded-full border-2 ${appearance.outfitColor === color ? "border-(--color-accent)" : "border-(--color-border)"}`}
                style={{ backgroundColor: color }}
                aria-label={`Цвет одежды ${color}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="w-full max-w-[600px] mx-auto mb-4 flex flex-col gap-2">
        <p className="text-white/90" style={{ fontSize: "var(--card-input-font-size)" }}>
          Фон аватара
        </p>
        <div className="flex gap-2 flex-wrap">
          {AVATAR_BACKGROUND_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => onChange({ ...appearance, avatarBackgroundColor: color })}
              className={`w-8 h-8 rounded-full border-2 ${(appearance.avatarBackgroundColor ?? AVATAR_BACKGROUND_COLORS[0]) === color ? "border-(--color-accent)" : "border-(--color-border)"}`}
              style={{ backgroundColor: color }}
              aria-label={`Фон аватара ${color}`}
            />
          ))}
        </div>
      </div>
    </>
  );
}

