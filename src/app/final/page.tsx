"use client";

import { useMemo } from "react";
import Navbar from "@/components/ui/Navbar";
import { loadPlayers } from "@/lib/storage/gameStorage";

export default function FinalPage() {
  const players = useMemo(() => loadPlayers() ?? [], []);
  const finalists = players.filter((player) => player.score > 0);

  return (
    <div className="min-h-screen flex flex-col items-center" style={{ backgroundColor: "var(--color-background-light)" }}>
      <Navbar title="ФИНАЛ" leftLabel="Твоя игра" showRightIcons />
      <main
        className="w-full rounded-xl border-2 border-(--color-border)"
        style={{
          maxWidth: "var(--content-max-width)",
          minHeight: "var(--content-min-height)",
          marginTop: "var(--content-margin)",
          marginBottom: "var(--content-margin)",
          padding: "var(--content-margin)",
          backgroundColor: "var(--color-background-dark)",
          borderStyle: "solid",
        }}
      >
        <h1 className="text-center text-white mb-4" style={{ fontSize: "var(--font-size-h4)" }}>
          Финальный раунд
        </h1>
        {finalists.length === 0 ? (
          <p className="text-center text-white/85">Нет игроков с положительным счетом. Игра завершена.</p>
        ) : (
          <div className="max-w-xl mx-auto">
            <p className="text-white/90 mb-3">Участники финала:</p>
            <ul className="flex flex-col gap-2">
              {finalists.map((player) => (
                <li key={player.id} className="rounded-lg border border-(--color-border) px-4 py-2 text-white/90">
                  {player.name}: {player.score}
                </li>
              ))}
            </ul>
            <p className="text-white/70 mt-4">Следующий шаг: реализовать ставки и ответы по очереди для каждого финалиста.</p>
          </div>
        )}
      </main>
    </div>
  );
}
