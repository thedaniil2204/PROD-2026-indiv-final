import React from "react";
import type { CharacterAppearance } from "@/types/character";
import { HIGHLIGHT, OUTLINE, SHADOW } from "@/components/start/preview/constants";

export default function renderHair(style: CharacterAppearance["hairStyle"], color: string) {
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

