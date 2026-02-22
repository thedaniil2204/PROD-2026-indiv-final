"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FinalParticipant } from "@/lib/storage/finalStorage";

type FinalPhase = "stake_intro" | "stake_turn" | "answer_ready" | "answering" | "reveal" | "result";

type DevFinalPanelProps = {
  participants: FinalParticipant[];
  onSetParticipantScore: (playerId: string, score: number) => void;
  onSetPhase: (phase: FinalPhase) => void;
};

export default function DevFinalPanel({
  participants,
  onSetParticipantScore,
  onSetPhase,
}: DevFinalPanelProps) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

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
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetPhase("stake_intro")}>Ставки intro</button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetPhase("stake_turn")}>Ставка игрока</button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetPhase("answer_ready")}>Готов к ответу</button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetPhase("answering")}>Вопрос</button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetPhase("reveal")}>Раскрытие</button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => onSetPhase("result")}>Результат</button>
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => router.push("/")}>Старт</button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => router.push("/round/1/")}>Раунд 1</button>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => router.push("/round/2/")}>Раунд 2</button>
      </div>
      <div className="flex flex-col gap-2">
        {participants.map((player) => (
          <div key={player.id} className="flex items-center gap-1.5">
            <span className="w-12 truncate text-xs">{player.name}</span>
            <input
              type="number"
              value={drafts[player.id] ?? String(player.score)}
              onChange={(event) => setDrafts((prev) => ({ ...prev, [player.id]: event.target.value }))}
              className="w-16 rounded border border-(--color-border) bg-(--color-background-light) px-2 py-1 text-xs text-white"
            />
            <button
              type="button"
              className="rounded border px-2 py-1 text-xs"
              onClick={() => onSetParticipantScore(player.id, Number(drafts[player.id] ?? player.score))}
            >
              Применить
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
