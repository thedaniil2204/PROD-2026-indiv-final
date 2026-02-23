"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DevPanelShared from "@/components/dev/DevPanelShared";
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
  const controlButtons = useMemo(
    () => [
      { label: "Ставки intro", onClick: () => onSetPhase("stake_intro") },
      { label: "Ставка игрока", onClick: () => onSetPhase("stake_turn") },
      { label: "Готов к ответу", onClick: () => onSetPhase("answer_ready") },
      { label: "Вопрос", onClick: () => onSetPhase("answering") },
      { label: "Раскрытие", onClick: () => onSetPhase("reveal") },
      { label: "Результат", onClick: () => onSetPhase("result") },
    ],
    [onSetPhase]
  );
  const navButtons = useMemo(
    () => [
      { label: "Старт", onClick: () => router.push("/?skipResume=1") },
      { label: "Раунд 1", onClick: () => router.push("/round/1/") },
      { label: "Раунд 2", onClick: () => router.push("/round/2/") },
    ],
    [router]
  );

  return (
    <DevPanelShared
      controlButtons={controlButtons}
      navButtons={navButtons}
      scoreRows={participants}
      drafts={drafts}
      onDraftChange={(playerId, value) => setDrafts((prev) => ({ ...prev, [playerId]: value }))}
      onApplyScore={onSetParticipantScore}
    />
  );
}
