type DevPanelButton = {
  label: string;
  onClick: () => void;
};

type DevPanelScoreRow = {
  id: string;
  name: string;
  score: number;
};

type DevPanelSharedProps = {
  controlButtons: DevPanelButton[];
  navButtons: DevPanelButton[];
  scoreRows: DevPanelScoreRow[];
  drafts: Record<string, string>;
  onDraftChange: (playerId: string, value: string) => void;
  onApplyScore: (playerId: string, score: number) => void;
};

const BUTTON_CLASS = "rounded border px-2 py-1 text-xs";

export default function DevPanelShared({
  controlButtons,
  navButtons,
  scoreRows,
  drafts,
  onDraftChange,
  onApplyScore,
}: DevPanelSharedProps) {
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
        {controlButtons.map((button) => (
          <button key={button.label} type="button" className={BUTTON_CLASS} onClick={button.onClick}>
            {button.label}
          </button>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap gap-2">
        {navButtons.map((button) => (
          <button key={button.label} type="button" className={BUTTON_CLASS} onClick={button.onClick}>
            {button.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {scoreRows.map((player) => (
          <div key={player.id} className="flex flex-col gap-1">
            <span className="text-xs wrap-break-word" title={player.name}>
              {player.name}
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={drafts[player.id] ?? String(player.score)}
                onChange={(event) => onDraftChange(player.id, event.target.value)}
                className="w-16 rounded border border-(--color-border) bg-(--color-background-light) px-2 py-1 text-xs text-white"
              />
              <button
                type="button"
                className={BUTTON_CLASS}
                onClick={() => onApplyScore(player.id, Number(drafts[player.id] ?? player.score))}
              >
                Применить
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
