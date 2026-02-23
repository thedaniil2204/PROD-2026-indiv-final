"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DevPanelShared from "@/components/dev/DevPanelShared";

type DevRoundPanelProps = {
  players: Array<{ id: string; name: string; score: number }>;
  onSetPlayerScore: (playerId: string, score: number) => void;
  onSetView: (view: "board" | "question") => void;
};

export default function DevRoundPanel({ players, onSetPlayerScore, onSetView }: DevRoundPanelProps) {
  const router = useRouter();
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, string>>({});
  const controlButtons = useMemo(
    () => [
      { label: "Экран табло", onClick: () => onSetView("board") },
      { label: "Экран вопроса", onClick: () => onSetView("question") },
    ],
    [onSetView]
  );
  const navButtons = useMemo(
    () => [
      { label: "Старт", onClick: () => router.push("/?skipResume=1") },
      { label: "Раунд 1", onClick: () => router.push("/round/1/") },
      { label: "Раунд 2", onClick: () => router.push("/round/2/") },
      { label: "Финал", onClick: () => router.push("/final/") },
    ],
    [router]
  );

  return (
    <DevPanelShared
      controlButtons={controlButtons}
      navButtons={navButtons}
      scoreRows={players}
      drafts={scoreDrafts}
      onDraftChange={(playerId, value) => setScoreDrafts((prev) => ({ ...prev, [playerId]: value }))}
      onApplyScore={onSetPlayerScore}
    />
  );
}
