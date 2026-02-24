import React, { useId } from "react";
import type { CharacterAppearance } from "@/types/character";
import renderAccessory from "@/components/start/preview/renderAccessory";
import { SHADOW } from "@/components/start/preview/constants";
import renderHair from "@/components/start/preview/renderHair";
import renderOutfit from "@/components/start/preview/renderOutfit";

type CharacterPreviewProps = {
  appearance: CharacterAppearance;
  size?: number;
};

const OUTLINE = "#151125";

const DEFAULT_AVATAR_BG = "#1a1438";

export default function CharacterPreview({ appearance, size = 120 }: CharacterPreviewProps) {
  const gradientId = useId();
  const bgColor = appearance.avatarBackgroundColor ?? DEFAULT_AVATAR_BG;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      role="img"
      aria-label="Предпросмотр персонажа"
    >
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="38%" r="70%">
          <stop offset="0%" stopColor={bgColor} />
          <stop offset="100%" stopColor={bgColor} />
        </radialGradient>
      </defs>
      <circle cx="64" cy="64" r="62" fill={`url(#${gradientId})`} />
      <circle cx="64" cy="64" r="60" fill="none" stroke="#2e2560" strokeWidth="2" />
      {renderOutfit(appearance.outfitStyle, appearance.outfitColor)}
      <rect x="56" y="84" width="16" height="10" rx="5" fill={appearance.skinTone} />
      <circle cx="64" cy="66" r="24" fill={appearance.skinTone} stroke={OUTLINE} strokeWidth="1.5" />
      {renderHair(appearance.hairStyle, appearance.hairColor)}
      <path d="M49 59 Q53 56 58 58" stroke={SHADOW} strokeWidth="2" fill="none" />
      <path d="M70 58 Q75 56 79 59" stroke={SHADOW} strokeWidth="2" fill="none" />
      <ellipse cx="55" cy="66" rx="2.6" ry="2.8" fill="#1a1a1a" />
      <ellipse cx="73" cy="66" rx="2.6" ry="2.8" fill="#1a1a1a" />
      <line x1="64" y1="69" x2="64" y2="74" stroke="#7a5a49" strokeWidth="1.5" />
      <path d="M56 78 Q64 84 72 78" stroke="#6c2f3d" strokeWidth="2.2" fill="none" />
      {renderAccessory(appearance.accessory)}
    </svg>
  );
}

