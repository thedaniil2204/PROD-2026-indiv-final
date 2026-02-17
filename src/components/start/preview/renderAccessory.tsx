import React from "react";
import type { CharacterAppearance } from "@/types/character";
import { OUTLINE } from "@/components/start/preview/constants";

export default function renderAccessory(type: CharacterAppearance["accessory"]) {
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

