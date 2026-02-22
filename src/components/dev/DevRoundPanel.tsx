"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type DevRoundPanelProps = {
  players: Array<{ id: string; name: string; score: number }>;
  onSetPlayerScore: (playerId: string, score: number) => void;
  onSetView: (view: "board" | "question") => void;
};

export default function DevRoundPanel({ players, onSetPlayerScore, onSetView }: DevRoundPanelProps) {
  const router = useRouter();
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, string>>({});

  return (
    <section
      className="fixed z-50 overflow-y-auto rounded-xl border-2 border-(--color-accent) bg-(--color-background-dark) p-3 text-white shadow-lg"
      style={{
        width: "var(--dev-panel-width)",
        top: "var(--dev-panel-top)",
        right: "var(--dev-panel-right)",
        bottom: "var(--dev-panel-bottom)",
        maxHeight: "var(--dev-panel-max-height)",
      }}
    >
      <p className="mb-2 text-sm font-semibold text-(--color-accent)">DEV MODE</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetView("board")}>
          Экран табло
        </button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetView("question")}>
          Экран вопроса
        </button>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => router.push("/")}>
          Старт
        </button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => router.push("/round/1/")}>
          Раунд 1
        </button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => router.push("/round/2/")}>
          Раунд 2
        </button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => router.push("/final/")}>
          Финал
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {players.map((player) => (
          <div key={player.id} className="flex items-center gap-1.5">
            <span className="w-12 truncate text-xs">{player.name}</span>
            <input
              type="number"
              value={scoreDrafts[player.id] ?? String(player.score)}
              onChange={(event) =>
                setScoreDrafts((prev) => ({ ...prev, [player.id]: event.target.value }))
              }
              className="w-16 rounded border border-(--color-border) bg-(--color-background-light) px-2 py-1 text-xs text-white"
            />
            <button
              type="button"
              className="rounded border px-2 py-1 text-xs"
              onClick={() => onSetPlayerScore(player.id, Number(scoreDrafts[player.id] ?? player.score))}
            >
              Применить
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
