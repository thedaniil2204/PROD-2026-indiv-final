import React from "react";
import type { CharacterAppearance } from "@/types/character";
import { HIGHLIGHT, OUTLINE, SHADOW } from "@/components/start/preview/constants";

export default function renderOutfit(style: CharacterAppearance["outfitStyle"], color: string) {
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

