import React from "react";
import type { CharacterAppearance } from "@/types/character";

type CharacterPreviewProps = {
  appearance: CharacterAppearance;
  size?: number;
};

const OUTLINE = "#151125";
const SHADOW = "#0f0c1f";
const HIGHLIGHT = "#ffffff";

function renderHair(style: CharacterAppearance["hairStyle"], color: string) {
  if (style === "long") {
    return (
      <>
        <path d="M34 44 Q64 30 94 44 L92 56 Q64 48 36 56 Z" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <rect x="30" y="50" width="10" height="36" rx="5" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <rect x="88" y="50" width="10" height="36" rx="5" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <path d="M40 45 Q64 38 88 45" stroke={HIGHLIGHT} strokeOpacity="0.14" strokeWidth="2.5" fill="none" />
      </>
    );
  }
  if (style === "ponytail") {
    return (
      <>
        <path d="M34 43 Q64 30 94 43 L93 55 Q64 47 35 55 Z" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <rect x="92" y="50" width="12" height="24" rx="6" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <rect x="90" y="47" width="9" height="7" rx="3.5" fill={SHADOW} opacity="0.65" />
      </>
    );
  }
  if (style === "mohawk") {
    return (
      <>
        <rect x="58" y="24" width="12" height="30" rx="6" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <rect x="61" y="27" width="6" height="13" rx="3" fill={HIGHLIGHT} opacity="0.18" />
      </>
    );
  }
  return (
    <>
      <path d="M36 44 Q64 30 92 44 L89 53 Q64 46 39 53 Z" fill={color} stroke={OUTLINE} strokeWidth="2" />
      <path d="M44 45 Q64 37 84 45" stroke={HIGHLIGHT} strokeOpacity="0.15" strokeWidth="2.5" fill="none" />
      <path d="M39 53 Q41 57 44 59" stroke={color} strokeWidth="4" fill="none" />
      <path d="M89 53 Q87 57 84 59" stroke={color} strokeWidth="4" fill="none" />
    </>
  );
}

function renderOutfit(style: CharacterAppearance["outfitStyle"], color: string) {
  if (style === "jacket") {
    return (
      <>
        <path d="M22 126 L30 86 H98 L106 126 Z" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <rect x="58" y="86" width="12" height="42" fill={SHADOW} opacity="0.75" />
      </>
    );
  }
  if (style === "armor") {
    return (
      <>
        <path d="M24 126 L34 86 H94 L104 126 Z" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <rect x="44" y="96" width="40" height="12" rx="6" fill="#d0d0d0" opacity="0.75" />
        <rect x="52" y="112" width="24" height="8" rx="4" fill="#a8a8a8" opacity="0.75" />
      </>
    );
  }
  if (style === "shirt") {
    return (
      <>
        <path d="M24 126 L32 88 H96 L104 126 Z" fill={color} stroke={OUTLINE} strokeWidth="2" />
        <path d="M52 88 L64 102 L76 88" stroke={SHADOW} strokeWidth="3" fill="none" />
      </>
    );
  }
  return (
    <>
      <path d="M22 126 L30 88 H98 L106 126 Z" fill={color} stroke={OUTLINE} strokeWidth="2" />
      <path d="M46 88 Q64 104 82 88" stroke={HIGHLIGHT} strokeOpacity="0.28" strokeWidth="3" fill="none" />
    </>
  );
}

function renderAccessory(type: CharacterAppearance["accessory"]) {
  if (type === "glasses") {
    return (
      <>
        <rect x="41" y="57" width="19" height="11" rx="4" stroke={OUTLINE} strokeWidth="2.5" fill="none" />
        <rect x="68" y="57" width="19" height="11" rx="4" stroke={OUTLINE} strokeWidth="2.5" fill="none" />
        <line x1="60" y1="62.5" x2="68" y2="62.5" stroke={OUTLINE} strokeWidth="2" />
      </>
    );
  }
  if (type === "earring") {
    return (
      <>
        <circle cx="89" cy="74" r="3.2" fill="#ffcf64" />
        <circle cx="89" cy="74" r="1.4" fill="#fff0c2" />
      </>
    );
  }
  return null;
}

export default function CharacterPreview({ appearance, size = 120 }: CharacterPreviewProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      role="img"
      aria-label="Предпросмотр персонажа"
    >
      <defs>
        <radialGradient id="bgGlow" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#342964" />
          <stop offset="100%" stopColor="#1a1438" />
        </radialGradient>
      </defs>
      <circle cx="64" cy="64" r="62" fill="url(#bgGlow)" />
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

