import type { StoredRoundPlayer } from "@/lib/storage/gameStorage";
import type { FinalParticipant } from "@/lib/storage/finalStorage";
import FinalPlayerTile from "@/components/final/FinalPlayerTile";

type FinalResultViewProps = {
  winner: FinalParticipant | null;
  allPlayers: StoredRoundPlayer[];
  onRestart: () => void;
};

export default function FinalResultView({ winner, allPlayers, onRestart }: FinalResultViewProps) {
  const sorted = [...allPlayers].sort((a, b) => b.score - a.score);
  const others = winner ? sorted.filter((p) => p.id !== winner.id) : sorted;
  return (
    <section className="w-full max-w-6xl mx-auto px-2 py-2">
      <div className="flex flex-col md:flex-row gap-4 md:justify-between md:items-start">
        <div className="flex justify-start">
          {winner ? (
            <FinalPlayerTile
              name={winner.name}
              score={winner.finalScore}
              appearance={winner.appearance}
              avatarSize={128}
              maxWidth={320}
            />
          ) : (
            <p className="rounded-xl bg-(--color-background-light) px-4 py-3 text-white/80">Победитель не определен</p>
          )}
        </div>
        <div className="rounded-xl bg-(--color-background-light) p-4 flex flex-col gap-3 w-full max-w-[260px] md:ml-auto">
          {others.map((player) => (
            <FinalPlayerTile
              key={player.id}
              name={player.name}
              score={player.score}
              appearance={player.appearance}
              avatarSize={56}
            />
          ))}
        </div>
      </div>
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onRestart}
          className="px-10 py-2 rounded-xl border-2 border-(--color-border) text-white hover:border-(--color-accent) hover:bg-(--color-accent)/20 transition-colors"
        >
          Играть снова
        </button>
      </div>
    </section>
  );
}
