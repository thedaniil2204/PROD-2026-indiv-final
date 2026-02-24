"use client";

import React from "react";
import CharacterPreview from "@/components/start/CharacterPreview";
import { DEFAULT_APPEARANCE, type CharacterAppearance } from "@/types/character";

export type RoundPlayerCardProps = {
  name: string;
  score: string;
  keyLabel?: string;
  isChooser?: boolean;
  appearance?: CharacterAppearance;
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
  appearance,
}: RoundPlayerCardProps) {
  return (
    <article
      className={[
        "flex flex-col items-center gap-2 rounded-xl",
        isChooser ? "border-2 border-(--color-accent)" : "border border-(--color-border)",
        "transition-colors",
        "bg-(--color-background-light)",
      ].join(" ")}
      style={{
        width: "100%",
        minWidth: "var(--round-card-min-width)",
        minHeight: "var(--round-card-min-height)",
        padding: "var(--round-card-padding)",
      }}
    >
      <div
        className={[
          "rounded-lg border-2 border-(--color-border)",
          "flex items-center justify-center shrink-0 overflow-hidden",
        ].join(" ")}
        style={{
          width: "var(--round-card-avatar-size)",
          height: "var(--round-card-avatar-size)",
        }}
      >
        <CharacterPreview appearance={appearance ?? DEFAULT_APPEARANCE} size={96} />
      </div>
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
