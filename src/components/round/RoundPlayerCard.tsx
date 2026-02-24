"use client";

import React from "react";
import PlayerAvatar from "@/components/start/PlayerAvatar";
import { CARD_BACKGROUND_CLASSES, type AvatarSource, type CardCustomization } from "@/types/character";

export type RoundPlayerCardProps = {
  name: string;
  score: string;
  keyLabel?: string;
  isChooser?: boolean;
  avatarSource?: AvatarSource | null;
  cardCustomization?: CardCustomization | null;
};

function formatKeyLabel(value?: string): string {
  if (!value) return "—";
  if (value === " ") return "Пробел";
  return value.toUpperCase();
}

export default function RoundPlayerCard({
  name,
  score,
  keyLabel,
  isChooser = false,
  avatarSource,
  cardCustomization,
}: RoundPlayerCardProps) {
  const bgClass = cardCustomization ? CARD_BACKGROUND_CLASSES[cardCustomization.cardBackground] : "card-bg-dark";
  const avatarFrame = cardCustomization?.avatarFrame ?? "default";

  return (
    <article
      className={[
        "flex flex-col items-center gap-2 rounded-xl",
        isChooser ? "border-2 border-(--color-accent)" : "border border-(--color-border)",
        "transition-colors",
        bgClass,
      ].join(" ")}
      style={{
        width: "100%",
        minWidth: "var(--round-card-min-width)",
        minHeight: "var(--round-card-min-height)",
        padding: "var(--round-card-padding)",
      }}
    >
      <PlayerAvatar
        avatarSource={avatarSource}
        size={100}
        avatarFrame={avatarFrame}
      />
      <div className="flex items-center justify-center gap-2 w-full min-w-0">
        <span
          className="truncate font-medium"
          style={{ color: "var(--color-text)", fontSize: "var(--round-card-input-font-size)" }}
        >
          {name || "Имя"}
        </span>
        <span
          className="font-semibold shrink-0"
          style={{
            color: "var(--color-money)",
            fontSize: "var(--round-card-input-font-size)",
            transform: "translateY(2px)",
          }}
        >
          {`${score}$`}
        </span>
      </div>
      <p
        className="var(--color-text)"
        style={{ fontSize: "calc(var(--round-card-input-font-size) - 2px)" }}
      >
        Клавиша: {formatKeyLabel(keyLabel)}
      </p>
    </article>
  );
}
