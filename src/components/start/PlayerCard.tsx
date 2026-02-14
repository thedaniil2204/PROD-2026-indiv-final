"use client";

import React, { useCallback } from "react";

export type PlayerCardProps = {
  name: string;
  keyLabel: string;
  onNameChange: (value: string) => void;
  onKeyChange: (key: string) => void;
  onProfileClick: () => void;
};

function formatKeyLabel(key: string): string {
  if (key === " ") return "Пробел";
  return key || "";
}

export default function PlayerCard({
  name,
  keyLabel,
  onNameChange,
  onKeyChange,
  onProfileClick,
}: PlayerCardProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const key = e.key.length === 1 ? e.key : e.code === "Space" ? " " : e.key;
      onKeyChange(key);
    },
    [onKeyChange]
  );

  return (
    <article
      className={[
        "flex flex-col items-center gap-3 rounded-xl",
        "border border-[var(--color-border)] transition-colors",
        "hover:border-[var(--color-accent)]/50 cursor-default",
      ].join(" ")}
      style={{
        width: "100%",
        maxWidth: "140px",
        minWidth: "var(--card-min-width)",
        minHeight: "var(--card-min-height)",
        padding: "var(--card-padding)",
        backgroundColor: "var(--color-background-light)",
      }}
    >
      <button
        type="button"
        onClick={onProfileClick}
        className={[
          "rounded-lg border-2 border-[var(--color-border)]",
          "flex items-center justify-center cursor-pointer",
          "hover:border-[var(--color-accent)] hover:bg-white/5 transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] shrink-0",
        ].join(" ")}
        style={{
          width: "var(--card-avatar-size)",
          height: "var(--card-avatar-size)",
        }}
        aria-label="Редактор персонажа"
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-text)"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
        </svg>
      </button>

      <div className="flex flex-col items-center gap-1.5 w-full">
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Имя"
          className={[
            "w-full px-2 py-1.5 rounded-lg border border-[var(--color-border)]",
            "bg-transparent text-white placeholder-white/50 text-center",
            "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent",
          ].join(" ")}
          style={{ fontSize: "var(--card-input-font-size)" }}
          maxLength={20}
          aria-label="Имя игрока"
        />
        <input
          type="text"
          value={formatKeyLabel(keyLabel)}
          onKeyDown={handleKeyDown}
          readOnly
          placeholder="Клавиша"
          className={[
            "w-full px-2 py-1.5 rounded-lg border border-[var(--color-border)]",
            "bg-transparent text-white/90 placeholder-white/50 text-center",
            "focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] cursor-pointer",
          ].join(" ")}
          style={{ fontSize: "var(--card-input-font-size)" }}
          aria-label="Клавиша для ответа"
        />
      </div>
    </article>
  );
}
