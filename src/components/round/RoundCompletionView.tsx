import type { CharacterAppearance } from "@/types/character";

type RoundCompletionViewProps = {
  roundId: string;
  players: Array<{
    id: string;
    name: string;
    score: number;
    key?: string;
    appearance?: CharacterAppearance;
  }>;
  onContinue: () => void;
};

export default function RoundCompletionView({ roundId, players, onContinue }: RoundCompletionViewProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const nextLabel = roundId === "1" ? "Перейти ко второму раунду" : "Перейти к финальному раунду";

  return (
    <main
      className="flex-1 min-w-0 flex flex-col items-center justify-center rounded-xl border-2 border-(--color-border)"
      style={{
        padding: "var(--content-margin)",
        backgroundColor: "var(--color-background-dark)",
        borderStyle: "solid",
      }}
    >
      <div className="w-full max-w-3xl rounded-2xl border border-(--color-border) bg-(--color-background-light) p-6">
        <h2 className="text-center text-white mb-4" style={{ fontSize: "var(--font-size-h4)" }}>
          Раунд {roundId} завершен
        </h2>
        <div className="flex flex-col gap-2 mb-6">
          {sortedPlayers.map((player, index) => (
            <div
              key={player.id}
              className="flex items-center justify-between rounded-lg border border-(--color-border) px-4 py-2"
            >
              <span className="text-white/90">
                {index + 1}. {player.name}
              </span>
              <span style={{ color: "var(--color-money)" }}>{player.score}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="px-6 py-3 rounded-xl border-2 border-(--color-border) bg-(--color-background-dark) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors btn-hover-scale"
          >
            {nextLabel}
          </button>
        </div>
      </div>
    </main>
  );
}
