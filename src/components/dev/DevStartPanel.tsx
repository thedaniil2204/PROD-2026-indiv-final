"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import DevPanelShared from "@/components/dev/DevPanelShared";

export default function DevStartPanel() {
  const router = useRouter();
  const controlButtons = useMemo(() => [], []);
  const navButtons = useMemo(
    () => [
      { label: "Раунд 1", onClick: () => router.push("/round/1/") },
      { label: "Раунд 2", onClick: () => router.push("/round/2/") },
      { label: "Финал", onClick: () => router.push("/final/") },
    ],
    [router]
  );
  const scoreRows = useMemo(() => [], []);

  return (
    <DevPanelShared
      controlButtons={controlButtons}
      navButtons={navButtons}
      scoreRows={scoreRows}
      drafts={{}}
      onDraftChange={() => {}}
      onApplyScore={() => {}}
    />
  );
}
