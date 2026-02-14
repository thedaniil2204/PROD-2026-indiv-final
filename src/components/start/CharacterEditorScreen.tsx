"use client";

import React from "react";
import Navbar from "@/components/ui/Navbar";

type CharacterEditorScreenProps = {
  playerName: string;
  onBack: () => void;
};

export default function CharacterEditorScreen({ playerName, onBack }: CharacterEditorScreenProps) {
  return (
    <div className="flex flex-col items-center gap-8 px-6 py-8 w-full">
      <p className="text-white/80" style={{ fontSize: "var(--font-size-h7)" }}>
        Редактор персонажа для: {playerName || "Игрок"}
      </p>
      <p className="text-white/60 text-sm">Здесь будет настройка внешнего вида (экстрафича).</p>
      <button
        type="button"
        onClick={onBack}
        className="px-6 py-3 rounded-xl border border-[var(--color-border)] text-white hover:bg-white/10 transition-colors"
        style={{ fontSize: "var(--font-size-h7)" }}
      >
        Назад
      </button>
    </div>
  );
}
