"use client";

import React from "react";
import Image from "next/image";
import CharacterPreview from "@/components/start/CharacterPreview";
import { DEFAULT_APPEARANCE, type AvatarSource, type AvatarFrameStyle } from "@/types/character";
import { getPresetAvatarUrl } from "@/lib/game/presetAvatars";

const FRAME_CLASSES: Record<AvatarFrameStyle, string> = {
  default: "rounded-lg border-2 border-(--color-border)",
  round: "rounded-full border-2 border-(--color-border)",
  double: "rounded-xl border-4 border-(--color-border)",
};

type PlayerAvatarProps = {
  /** Источник аватара. Если нет — показывается дефолтный редакторский персонаж. */
  avatarSource?: AvatarSource | null;
  size?: number;
  /** Стиль рамки вокруг аватара. */
  avatarFrame?: AvatarFrameStyle;
  className?: string;
};

export default function PlayerAvatar({
  avatarSource,
  size = 120,
  avatarFrame = "default",
  className = "",
}: PlayerAvatarProps) {
  const frameClass = FRAME_CLASSES[avatarFrame] ?? FRAME_CLASSES.default;
  const effectiveSource: AvatarSource =
    avatarSource ?? { type: "editor", appearance: DEFAULT_APPEARANCE };

  const content =
    effectiveSource.type === "preset" ? (
      (() => {
        const url = getPresetAvatarUrl(effectiveSource.presetIndex);
        if (!url) return <CharacterPreview appearance={DEFAULT_APPEARANCE} size={size} />;
        return (
          <Image
            src={url}
            alt="Аватар"
            width={size}
            height={size}
            className="object-cover w-full h-full"
          />
        );
      })()
    ) : effectiveSource.type === "custom" ? (
      <Image
        src={effectiveSource.dataUrl}
        alt="Аватар"
        width={size}
        height={size}
        className="object-cover w-full h-full"
        unoptimized
      />
    ) : (
      <CharacterPreview appearance={effectiveSource.appearance} size={size} />
    );

  return (
    <div
      className={`${frameClass} overflow-hidden flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {content}
    </div>
  );
}
